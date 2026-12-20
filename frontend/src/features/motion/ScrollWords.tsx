/** Keep Arabic shaping intact and let the browser balance lines naturally. */
export function ScrollWords({
    text,
    className = "",
    animateOnScroll = true,
}: {
    text: string;
    className?: string;
    animateOnScroll?: boolean;
}) {
    if (!animateOnScroll) return <>{text}</>;
    return (
        <span className={className} data-words="">
            {text.split(" ").map((word, i) => (
                <span key={i}>
                    <span data-scroll-word="">{word}</span>{" "}
                </span>
            ))}
        </span>
    );
}
