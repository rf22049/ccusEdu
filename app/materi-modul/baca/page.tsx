
import { Suspense } from "react";
import PdfMaterialReader from "@/components/pdf-material-reader";

type SearchParamValue = string | string[] | undefined;

type ReaderPageProps = {
    searchParams: Promise<{
        src?: SearchParamValue;
        title?: SearchParamValue;
        slug?: SearchParamValue;
    }>;
};

function getSingleParam(value: SearchParamValue): string
{
    return Array.isArray(value)
        ? value[0] ?? ""
        : value ?? "";
}

/* ---------------------------------------------------------
   LOADING FALLBACK
--------------------------------------------------------- */

function ReaderLoading()
{
    return (
        <main className="pdfReaderFallback">
            <p>Mempersiapkan pembaca PDF...</p>
        </main>
    );
}

/* ---------------------------------------------------------
   READER CONTENT
--------------------------------------------------------- */

async function PdfReaderContent({
    searchParams
}: ReaderPageProps)
{
    const params = await searchParams;

    const source = getSingleParam(params.src);
    const title =
        getSingleParam(params.title) || "Materi CCS";
    const slug = getSingleParam(params.slug);

    const isAllowedSource =
        source.startsWith("/api/resources/")
        || source.startsWith("/downloads/materials/");

    if (!isAllowedSource || source.startsWith("//"))
    {
        return (
            <main className="pdfReaderFallback">
                <div>
                    <h1>Materi tidak ditemukan</h1>

                    <p>
                        Tautan PDF tidak valid atau tidak tersedia.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <PdfMaterialReader
            source={source}
            title={title}
            slug={slug}
        />
    );
}

/* ---------------------------------------------------------
   PAGE ENTRY
--------------------------------------------------------- */

export default function PdfReaderPage({
    searchParams
}: ReaderPageProps)
{
    return (
        <Suspense fallback={<ReaderLoading />}>
            <PdfReaderContent searchParams={searchParams} />
        </Suspense>
    );
}
