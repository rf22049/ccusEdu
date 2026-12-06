import type { ReactNode } from "react";


type Props = {
    section: "Bagian 1" | "Bagian 2" | "Bagian 3";
    instruction: string;
    children: ReactNode;
};


export default function Materi1InteractionFrame({
    section,
    instruction,
    children,
}: Props)
{
    return (
        <section className="m1-interaction-shell">

            <div className="m1-section-instruction">

                <span className="m1-section-label">
                    {section}
                </span>

                <p>
                    {instruction}
                </p>

            </div>

            {children}

        </section>
    );
}
