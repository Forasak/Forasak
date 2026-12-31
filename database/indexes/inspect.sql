SELECT t.relname AS table_name, i.relname AS index_name, x.indisvalid, x.indisready,
       pg_size_pretty(pg_relation_size(i.oid)) AS index_size, s.idx_scan,
       pg_get_indexdef(i.oid) AS definition
FROM pg_index x
JOIN pg_class i ON i.oid = x.indexrelid
JOIN pg_class t ON t.oid = x.indrelid
LEFT JOIN pg_stat_user_indexes s ON s.indexrelid = i.oid
WHERE t.relnamespace = 'forasak'::regnamespace
  AND t.relname IN ('ContentItems', 'Inquiries', 'Subscribers')
ORDER BY t.relname, i.relname;
