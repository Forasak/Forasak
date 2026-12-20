// A shallow, irregular tear with a second exposed fibre edge.
export function Paper() {
    return (
        <div aria-hidden="true" className="concertina">
            <div className="hinge">
                <i />
                <div className="hinge">
                    <i />
                    <div className="hinge">
                        <i />
                        <div className="hinge">
                            <i />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Strip({ count }: { count: number }) {
    return (
        <div className="sheet-strip">
            <i />
            {count > 1 && <Strip count={count - 1} />}
        </div>
    );
}
export function PageCover() {
    return (
        <div aria-hidden="true" className="sheet-cover">
            <Strip count={6} />
        </div>
    );
}
