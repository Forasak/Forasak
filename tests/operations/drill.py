"""Disposable loopback-only rehearsal. Run from repository root after building Debug."""
import concurrent.futures
import contextlib
import http.client
import http.server
import json
import math
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import time

if not __debug__:
    raise RuntimeError("Assertions are required")
root = Path.cwd()
dll = root / "src/Forasak.Web/bin/Debug/net10.0/Forasak.Web.dll"
assert dll.exists(), "Build the Debug solution first"
port = int(os.getenv("PGPORT", "5432"))
assert 0 < port < 65536
host = "127.0.0.1"
url = "http://127.0.0.1:5634"
# Do not inherit service URLs, SMTP credentials, OTLP headers or a production database.
env = {k: os.environ[k] for k in ("PATH","LD_LIBRARY_PATH","DOTNET_ROOT","PGPASSWORD","PGUSER") if k in os.environ}
env.update(PGHOST=host, PGPORT=str(port), PGDATABASE="postgres", PGCONNECT_TIMEOUT="5",
           PGPASSFILE="/nonexistent/forasak.pgpass", PGSSLMODE="disable", NO_PROXY="*", no_proxy="*")
env.setdefault("PGUSER", "postgres")
assert env["PGUSER"].isidentifier()
def run(*args, capture=False, **options):
    return subprocess.run(args, env=env, check=True, stdout=subprocess.PIPE if capture else None, **options).stdout

def sql(db, statement):
    return run("psql", "-XAtq", "-v", "ON_ERROR_STOP=1", "-d", db, "-c", statement, capture=True)

@contextlib.contextmanager
def disposable():
    name = "forasak_drill_" + secrets.token_hex(10)
    run("createdb", "-T", "template0", name)
    try:
        yield name
    finally:
        run("dropdb", name)

def snapshot(db):
    tables = sql(db, """SELECT format('%I.%I',schemaname,tablename) FROM pg_tables
        WHERE schemaname IN ('forasak','public') ORDER BY 1""").decode().splitlines()
    assert 'forasak."Subscribers"' in tables
    return {t:sql(db, f"COPY (SELECT to_jsonb(r)::text FROM {t} r ORDER BY 1) TO STDOUT") for t in tables}

def recovery(db, work):
    source = snapshot(db)
    assert source['forasak."Subscribers"'] and source['forasak."Inquiries"']
    archive = work/"backup.dump"
    run("pg_dump", "-Fc", "-d", db, "-f", archive)
    media = work/"wwwroot/uploads"
    assert any(x.is_file() for x in media.rglob("*"))
    shutil.copytree(media, work/"backup-media")
    with disposable() as restored:
        start = time.monotonic()
        run("pg_restore", "--exit-on-error", "--single-transaction", "--no-owner", "--no-acl", "-d", restored, archive)
        shutil.copytree(work/"backup-media", work/"restored-media")
        for f in media.rglob("*"):
            if f.is_file():
                assert f.read_bytes() == (work/"restored-media"/f.relative_to(media)).read_bytes()
        assert snapshot(restored) == source
        assert sql(db,"SELECT indexdef FROM pg_indexes WHERE schemaname='forasak' ORDER BY 1") == sql(
            restored,"SELECT indexdef FROM pg_indexes WHERE schemaname='forasak' ORDER BY 1")
        print("PASS restore and compare",len(source),"tables, indexes and media in",round(time.monotonic()-start,2),"s")

def request(path,headers=None):
    conn = http.client.HTTPConnection(host,5634,timeout=10)
    try:
        conn.request("GET",path,headers=headers or {})
        res = conn.getresponse()
        return res.status,res.headers,res.read()
    finally:
        conn.close()

def exercise(i):
    started=time.perf_counter()
    path=("/api/v1/content?pageSize=12","/api/v1/site-config","/api/v1/team","/api/v1/news")[i%4]
    status,_,body=request(path)
    assert status == 200 and isinstance(json.loads(body),(dict,list))
    return (time.perf_counter()-started)*1000

def load():
    for workers,count in ((1,20),(8,160),(24,240),(1,20)):
        started=time.perf_counter()
        with concurrent.futures.ThreadPoolExecutor(workers) as pool:
            times=sorted(pool.map(exercise, range(count)))
        print("workers",workers,"requests",count,"requests/s",round(count/(time.perf_counter()-started)),
              "p95 ms",round(times[math.ceil(.95*count)-1],1),"max ms",round(times[-1],1))
        assert request("/healthz")[0] == 200

trace = secrets.token_hex(16)
marker = "private-" + secrets.token_hex(12)
class Collector(http.server.BaseHTTPRequestHandler):
    data = bytearray()
    def log_message(self,*args):
        pass
    def do_POST(self):
        assert self.path in ("/v1/traces","/v1/metrics")
        self.data.extend(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(200)
        self.send_header("Content-Type","application/x-protobuf")
        self.end_headers()

def check():
    for path in ("summary","activity","dashboard","subscribers/export"):
        status,headers,_=request("/api/v1/admin/"+path,{"Origin":"https://outside.invalid"})
        assert status==401 and "no-store" in headers["Cache-Control"]
        assert "Access-Control-Allow-Origin" not in headers
        assert headers["X-Frame-Options"]=="DENY"
    _,headers,_=request("/api/v1/content?q="+marker,{"traceparent":f"00-{trace}-0123456789abcdef-01"})
    assert headers["X-Trace-Id"]==trace
    assert request("/api/v1/leave/"+marker)[0]==400
    run(sys.executable,"tests/launch/check.py")
    run("dotnet","test","--no-build","-m:1","-p:RunPostgresIntegration=true")
    sql(db, """INSERT INTO forasak."ContentItems"
        ("Id","Slug","Status","CreatedAt","UpdatedAt","PublishedAt","TitleAr","TitleEn",
        "SummaryAr","SummaryEn","BodyAr","BodyEn","Type","OutcomesJson")
        SELECT gen_random_uuid(),'drill-'||i, i%3,now(),now(),now()-i*interval '1 minute',
        'تجربة','Fixture '||i,'ملخص','Summary',repeat('نص',100),repeat('body',50),'Courses','[]'
        FROM generate_series(1,3000) i""")
    sql(db, 'ANALYZE forasak."ContentItems"')
    assert json.loads(request("/api/v1/content")[2])["total"] >= 1000
    load()

with tempfile.TemporaryDirectory() as directory, disposable() as db, http.server.ThreadingHTTPServer((host,0),Collector) as collector:
    work=Path(directory)
    (work/"wwwroot").mkdir()
    threading.Thread(target=collector.serve_forever,daemon=True).start()
    conn=f"Host={host};Port={port};Database={db};Username={env['PGUSER']};SSL Mode=Disable"
    env.update(HOME=directory, ASPNETCORE_ENVIRONMENT="Development", ASPNETCORE_URLS=url,
        ConnectionStrings__Forasak=conn, FORASAK_TEST_POSTGRES_CONNECTION=conn, FORASAK_E2E_BASE_URL=url,
        Forasak__AdminEmail="test@example.invalid",Forasak__AdminPassword="Local!7"+secrets.token_hex(18),
        Email__Provider="Smtp",Email__Host=host,Email__Port="5525",Email__UseSsl="false",Email__Username="local",
        Email__Password="local",Email__ToAddress="test@example.invalid",Email__FromAddress="admin@example.invalid",
        Email__PublicApiUrl=url,Email__PublicSiteUrl=url,Email__BrandImageUrl=url+"/media/logo.webp",Media__Provider="Local",
        Telemetry__Enabled="true",Telemetry__SampleRatio="1",OTEL_EXPORTER_OTLP_ENDPOINT=f"http://{host}:{collector.server_port}",
        OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf",OTEL_METRIC_EXPORT_INTERVAL="1000")
    run("node","tests/operations/relay.cjs")
    log=work/"api.log"
    with log.open("wb") as stream:
        server=subprocess.Popen(["dotnet",dll],cwd=work,env=env,stdout=stream,stderr=subprocess.STDOUT)
        try:
            for _ in range(80):
                if server.poll() is not None:
                    raise RuntimeError("Local API exited. Verify the build, PostgreSQL and port 5634.")
                try:
                    if request("/healthz")[0]==200: break
                except OSError: pass
                time.sleep(.25)
            else: raise TimeoutError("API did not start")
            check()
        finally:
            server.terminate()
            server.wait(timeout=20)
            collector.shutdown()
    logs=log.read_bytes()
    assert marker.encode() not in logs and marker.encode() not in Collector.data
    assert trace.encode() in logs and bytes.fromhex(trace) in Collector.data
    for tag in (b"database.command",b"api.request",b"forasak.http.duration",b"forasak.mail.attempts"):
        assert tag in Collector.data, tag
    print("PASS OTLP metrics, trace correlation and private marker exclusion")
    recovery(db,work)
