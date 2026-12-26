/** Renders backtick-marked spans of project copy as inline code. */
export function InlineCodeText({ text }: { text: string }): React.ReactNode {
    return text.split("`").map((part, index) =>
        index % 2 === 1 ? (
            <code key={index} className="font-mono text-[0.9em] text-heading">
                {part}
            </code>
        ) : (
            part
        )
    );
}
