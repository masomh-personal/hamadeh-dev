interface JsonLdProps {
    data: Record<string, unknown>;
}

/**
 * Safely serializes structured JSON-LD data into a `<script>` element,
 * escaping `<` to prevent script-tag breakout.
 */
export function JsonLd({ data }: JsonLdProps): React.ReactElement {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify(data).replace(/</g, "\\u003c"),
            }}
        />
    );
}
