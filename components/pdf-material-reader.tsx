
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";

type ReaderProps = {
    source: string;
    title: string;
    slug: string;
};

type TocItem = {
    id: string;
    title: string;
    page: number;
    level: number;
};

type RawTocItem = {
    title: string;
    page: number;
    level: number;
};

type PdfOutlineNode =
    NonNullable<
        Awaited<ReturnType<PDFDocumentProxy["getOutline"]>>
    >[number];

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
).toString();

/* =========================================================
   01. SOURCE HELPERS
========================================================= */

function getInlineSource(source: string): string
{
    if (/[?&]inline=1(?:&|$)/.test(source))
    {
        return source;
    }

    const separator = source.includes("?") ? "&" : "?";

    return `${source}${separator}inline=1`;
}

function getDownloadSource(source: string): string
{
    return source
        .replace(
            /([?&])inline=1(&|$)/,
            (_, separator, trailing) =>
                trailing ? separator : ""
        )
        .replace(/[?&]$/, "");
}

function normalizeTitle(value: string): string
{
    return value
        .replace(/\s+/g, " ")
        .replace(/\s+([,.;:?!])/g, "$1")
        .trim();
}

function normalizeKey(value: string): string
{
    return normalizeTitle(value)
        .toLocaleLowerCase("id")
        .replace(/[–—]/g, "-")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

function createId(value: string, index: number): string
{
    return `${normalizeKey(value).replace(/\s+/g, "-")}-${index}`;
}

function formatSessionTitle(
    session: string,
    section?: string
): string
{
    const cleanSession = normalizeTitle(session);
    const cleanSection = section
        ? normalizeTitle(section)
        : "";

    return cleanSection
        ? `${cleanSession} — ${cleanSection}`
        : cleanSession;
}

/* =========================================================
   02. INVALID / NOISY TITLE FILTER
========================================================= */

function isNoiseTitle(value: string): boolean
{
    const title = normalizeTitle(value);

    if (!title)
    {
        return true;
    }

    /*
     * Session labels are valid parent headings.
     */

    if (/^sesi\s+\d+$/i.test(title))
    {
        return false;
    }

    /*
     * Remove page-number labels.
     */

    if (/^page\s*0*\d+$/i.test(title))
    {
        return true;
    }

    /*
     * Remove URLs, email addresses and website footers.
     */

    if (
        /https?:\/\//i.test(title)
        || /www\./i.test(title)
        || /@/.test(title)
        || /ccusedu\.universitaspertamina\.ac\.id/i.test(title)
    )
    {
        return true;
    }

    /*
     * Remove document credits and institutional metadata.
     */

    if (
        /^(disusun|oleh|universitas pertamina|institut teknologi bandung)$/i
            .test(title)
    )
    {
        return true;
    }

    /*
     * One-word headings are allowed only for
     * recognized section labels.
     */

    const allowedSingleWordTitles = [
        "pendahuluan",
        "glosarium",
        "kesimpulan",
        "penutup",
    ];

    const words = title.split(/\s+/).filter(Boolean);

    if (
        words.length === 1
        && !allowedSingleWordTitles.includes(
            title.toLocaleLowerCase("id")
        )
    )
    {
        return true;
    }

    /*
     * Remove excessively long text fragments.
     * They are usually paragraphs, not headings.
     */

    if (title.length > 105 || words.length > 13)
    {
        return true;
    }

    /*
     * Exclude closing decorative sentences
     * from the end page.
     */

    if (/^mari bersama-sama/i.test(title))
    {
        return true;
    }

    if (/^\d+\s*$/.test(title))
    {
        return true;
    }

    return false;
}

/* =========================================================
   03. PAGE TYPE DETECTION
========================================================= */

async function getPageText(
    document: PDFDocumentProxy,
    pageNumber: number
): Promise<string>
{
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();

    return content.items
        .map((item) =>
            "str" in item ? item.str : ""
        )
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
}

function isNonContentPageText(value: string): boolean
{
    const text = value.toLocaleLowerCase("id");

    /*
     * Credits / author page.
     */

    if (
        text.includes("disusun")
        && text.includes("oleh")
        && (
            text.includes("universitas pertamina")
            || text.includes("institut teknologi bandung")
        )
    )
    {
        return true;
    }

    /*
     * Schedule / framework page.
     */

    if (
        text.includes("kerangka modul")
        && text.includes("topik utama")
        && text.includes("durasi")
    )
    {
        return true;
    }

    /*
     * Summary pages.
     */

    if (/ringkasan\s+materi\s+modul/i.test(text))
    {
        return true;
    }

    /*
     * References / bibliography pages.
     */

    if (
        /referensi\s+modul/i.test(text)
        || (
            text.includes("global ccs institute")
            && text.includes("international energy agency")
            && text.includes("intergovernmental panel")
        )
    )
    {
        return true;
    }

    /*
     * Contents pages should not become chapters.
     */

    if (
        /(daftar isi|table of contents)/i.test(text)
        && text.length > 250
    )
    {
        return true;
    }

    return false;
}

/* =========================================================
   04. RESOLVE PDF BOOKMARK DESTINATION
========================================================= */

async function resolveOutlinePage(
    document: PDFDocumentProxy,
    item: PdfOutlineNode
): Promise<number | null>
{
    try
    {
        let destination: unknown = item.dest;

        if (typeof destination === "string")
        {
            destination = await document.getDestination(
                destination
            );
        }

        if (
            !Array.isArray(destination)
            || !destination[0]
        )
        {
            return null;
        }

        const reference =
            destination[0] as Parameters<
                PDFDocumentProxy["getPageIndex"]
            >[0];

        return (
            await document.getPageIndex(reference)
        ) + 1;
    }
    catch
    {
        return null;
    }
}

/* =========================================================
   05. EXTRACT AND CLEAN EMBEDDED PDF OUTLINE
========================================================= */

async function extractPdfOutline(
    document: PDFDocumentProxy
): Promise<TocItem[]>
{
    const outline = await document.getOutline();

    if (!outline || outline.length === 0)
    {
        return [];
    }

    const rawEntries: RawTocItem[] = [];

    async function walk(
        items: PdfOutlineNode[],
        level: number
    )
    {
        for (const item of items)
        {
            const page = await resolveOutlinePage(
                document,
                item
            );

            if (page)
            {
                rawEntries.push({
                    title: normalizeTitle(item.title),
                    page,
                    level,
                });
            }

            if (item.items?.length)
            {
                await walk(
                    item.items as PdfOutlineNode[],
                    level + 1
                );
            }
        }
    }

    await walk(outline, 0);

    if (rawEntries.length === 0)
    {
        return [];
    }

    /*
     * Cache page types to avoid extracting
     * the same page text repeatedly.
     */

    const pageTextCache = new Map<number, string>();

    async function shouldSkipPage(
        pageNumber: number
    ): Promise<boolean>
    {
        if (!pageTextCache.has(pageNumber))
        {
            const text = await getPageText(
                document,
                pageNumber
            );

            pageTextCache.set(pageNumber, text);
        }

        return isNonContentPageText(
            pageTextCache.get(pageNumber) ?? ""
        );
    }

    /*
     * Group bookmarks by actual PDF page.
     */

    const pageGroups = new Map<number, RawTocItem[]>();

    for (const entry of rawEntries)
    {
        const group = pageGroups.get(entry.page) ?? [];

        group.push(entry);

        pageGroups.set(entry.page, group);
    }

    const orderedPages = [...pageGroups.keys()]
        .sort((a, b) => a - b);

    const result: TocItem[] = [];

    const seenParentTitles = new Set<string>();
    const seenChildTitles = new Set<string>();

    /*
     * Build the hierarchy.
     *
     * Example:
     * Sesi 1 + Pendahuluan
     *     - Mengapa Kita Harus Peduli...
     *     - Miskonsepsi Penyimpanan...
     */

    for (const pageNumber of orderedPages)
    {
        if (await shouldSkipPage(pageNumber))
        {
            continue;
        }

        const candidates = (
            pageGroups.get(pageNumber) ?? []
        ).filter((entry) => !isNoiseTitle(entry.title));

        if (candidates.length === 0)
        {
            continue;
        }

        const sessionIndex = candidates.findIndex(
            (entry) => /^sesi\s+\d+$/i.test(entry.title)
        );

        /* -------------------------------------------------
           SESSION-BASED PDF
        ------------------------------------------------- */

        if (sessionIndex >= 0)
        {
            const session = candidates[sessionIndex];

            /*
             * The section label may be stored separately
             * from the session number in Canva-generated PDFs.
             */

            let sectionIndex = -1;

            for (
                let index = sessionIndex + 1;
                index < candidates.length;
                index++
            )
            {
                const candidate = candidates[index];

                const wordCount =
                    candidate.title.split(/\s+/).length;

                if (
                    candidate.level <= session.level + 1
                    && wordCount <= 6
                    && candidate.title.length <= 55
                )
                {
                    sectionIndex = index;
                    break;
                }
            }

            const section = sectionIndex >= 0
                ? candidates[sectionIndex]
                : null;

            const parentTitle = formatSessionTitle(
                session.title,
                section?.title
            );

            const parentKey = normalizeKey(parentTitle);

            if (!seenParentTitles.has(parentKey))
            {
                result.push({
                    id: createId(parentTitle, result.length),
                    title: parentTitle,
                    page: session.page,
                    level: 0,
                });

                seenParentTitles.add(parentKey);
            }

            const sectionLevel =
                section?.level ?? session.level;

            /*
             * Add only meaningful headings below
             * the main session heading.
             */

            for (let index = sessionIndex + 1;
                index < candidates.length;
                index++)
            {
                if (index === sectionIndex)
                {
                    continue;
                }

                const candidate = candidates[index];

                if (candidate.level <= sectionLevel)
                {
                    continue;
                }

                if (
                    candidate.level > sectionLevel + 2
                    || isNoiseTitle(candidate.title)
                )
                {
                    continue;
                }

                const childKey =
                    `${parentKey}|${normalizeKey(candidate.title)}`;

                if (seenChildTitles.has(childKey))
                {
                    continue;
                }

                result.push({
                    id: createId(
                        `${parentKey}-${candidate.title}`,
                        result.length
                    ),
                    title: candidate.title,
                    page: candidate.page,
                    level: Math.min(
                        2,
                        Math.max(
                            1,
                            candidate.level - sectionLevel
                        )
                    ),
                });

                seenChildTitles.add(childKey);
            }

            continue;
        }

        /* -------------------------------------------------
           GENERIC PDF / GLOSSARY
        ------------------------------------------------- */

        const hasGlossary = candidates.some(
            (entry) => /^glosarium$/i.test(entry.title)
        );

        for (const candidate of candidates)
        {
            /*
             * "Modul CCS" is a subtitle inside the
             * glossary cover, not a separate TOC entry.
             */

            if (
                hasGlossary
                && /^modul\s+ccs$/i.test(candidate.title)
            )
            {
                continue;
            }

            if (isNoiseTitle(candidate.title))
            {
                continue;
            }

            const normalized = normalizeKey(candidate.title);

            const key = `${candidate.page}|${normalized}`;

            if (seenChildTitles.has(key))
            {
                continue;
            }

            const level = candidate.level <= 1
                ? 0
                : Math.min(2, candidate.level - 1);

            result.push({
                id: createId(candidate.title, result.length),
                title: candidate.title,
                page: candidate.page,
                level,
            });

            seenChildTitles.add(key);
        }
    }

    return result;
}

/* =========================================================
   06. FALLBACK — VISUAL HEADING DETECTION
   Used only when the PDF outline is unavailable or invalid.

   Detects large, bold headings near the top of the page.
   It does not use broad keyword matching.
========================================================= */

type PositionedText = {
    text: string;
    x: number;
    y: number;
    fontSize: number;
    fontName: string;
};

type PositionedRow = {
    items: PositionedText[];
    y: number;
    x: number;
    fontSize: number;
    bold: boolean;
};

function median(values: number[]): number
{
    if (values.length === 0)
    {
        return 0;
    }

    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    return sorted.length % 2 === 0
        ? (sorted[middle - 1] + sorted[middle]) / 2
        : sorted[middle];
}

async function extractVisualHeadingFallback(
    document: PDFDocumentProxy
): Promise<TocItem[]>
{
    const result: TocItem[] = [];
    const seenTitles = new Set<string>();

    for (
        let pageNumber = 1;
        pageNumber <= document.numPages;
        pageNumber++
    )
    {
        const page = await document.getPage(pageNumber);
        const content = await page.getTextContent();

        const pageText = content.items
            .map((item) =>
                "str" in item ? item.str : ""
            )
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();

        if (isNonContentPageText(pageText))
        {
            continue;
        }

        const positioned: PositionedText[] =
            content.items.flatMap((item) =>
            {
                if (
                    !("str" in item)
                    || !("transform" in item)
                )
                {
                    return [];
                }

                const transform = item.transform;

                const text = normalizeTitle(item.str);

                if (!text)
                {
                    return [];
                }

                const fontSize = Math.max(
                    item.height || 0,
                    Math.hypot(
                        transform[2] || 0,
                        transform[3] || 0
                    )
                );

                return [{
                    text,
                    x: transform[4] || 0,
                    y: transform[5] || 0,
                    fontSize,
                    fontName: item.fontName || "",
                }];
            });

        if (positioned.length === 0)
        {
            continue;
        }

        const fontMedian = median(
            positioned
                .map((item) => item.fontSize)
                .filter((size) => size > 4)
        );

        const minimumHeadingSize = Math.max(
            15,
            fontMedian * 1.3
        );

        const pageHeight = Math.abs(
            page.view[3] - page.view[1]
        );

        /*
         * Group text fragments into visual rows.
         */

        positioned.sort(
            (a, b) => b.y - a.y || a.x - b.x
        );

        const rows: PositionedRow[] = [];

        for (const item of positioned)
        {
            const lastRow = rows[rows.length - 1];

            if (
                lastRow
                && Math.abs(lastRow.y - item.y) <= 3.5
            )
            {
                lastRow.items.push(item);
                lastRow.fontSize = Math.max(
                    lastRow.fontSize,
                    item.fontSize
                );

                lastRow.bold =
                    lastRow.bold
                    || /bold|semibold|demi|heavy/i.test(item.fontName);
            }
            else
            {
                rows.push({
                    items: [item],
                    y: item.y,
                    x: item.x,
                    fontSize: item.fontSize,
                    bold: /bold|semibold|demi|heavy/i.test(item.fontName),
                });
            }
        }

        for (const row of rows)
        {
            row.items.sort((a, b) => a.x - b.x);
        }

        /*
         * Search only in the upper part of the page.
         */

        const headingRows = rows.filter((row) => (
            row.y >= pageHeight * 0.58
            && row.fontSize >= minimumHeadingSize
            && (
                row.bold
                || row.fontSize >= minimumHeadingSize * 1.35
            )
        ));

        if (headingRows.length === 0)
        {
            continue;
        }

        /*
         * Join multiline headings that share the
         * same visual alignment and font scale.
         */

        const selectedRows = [headingRows[0]];

        for (
            let index = 1;
            index < headingRows.length;
            index++
        )
        {
            const previous =
                selectedRows[selectedRows.length - 1];

            const current = headingRows[index];

            const verticalGap = previous.y - current.y;
            const maximumGap = Math.max(
                22,
                previous.fontSize * 1.18
            );

            const horizontalGap =
                Math.abs(previous.x - current.x);

            if (
                verticalGap > maximumGap
                || horizontalGap > 85
                || current.fontSize < previous.fontSize * 0.75
            )
            {
                break;
            }

            selectedRows.push(current);
        }

        const heading = selectedRows
            .map((row) =>
                row.items.map((item) => item.text).join(" ")
            )
            .join(" ");

        const cleanHeading = normalizeTitle(heading);

        if (isNoiseTitle(cleanHeading))
        {
            continue;
        }

        const sessionMatch = cleanHeading.match(
            /^(Sesi\s+\d+)\s+(.+)$/i
        );

        const finalTitle = sessionMatch
            ? `${sessionMatch[1]} — ${sessionMatch[2]}`
            : cleanHeading;

        const key = normalizeKey(finalTitle);

        if (seenTitles.has(key))
        {
            continue;
        }

        result.push({
            id: createId(finalTitle, result.length),
            title: finalTitle,
            page: pageNumber,
            level: 0,
        });

        seenTitles.add(key);
    }

    return result;
}

/* =========================================================
   07. PDF MATERIAL READER
========================================================= */

export default function PdfMaterialReader({
    source,
    title,
    slug,
}: ReaderProps)
{
    const [document, setDocument] =
        useState<PDFDocumentProxy | null>(null);

    const [toc, setToc] = useState<TocItem[]>([]);
    const [tocOpen, setTocOpen] = useState(true);
    const [activeTocId, setActiveTocId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const pageContainerRef =
        useRef<HTMLDivElement | null>(null);

    const canvasRefs =
        useRef<(HTMLCanvasElement | null)[]>([]);

    /* -----------------------------------------------------
       LOAD PDF
    ----------------------------------------------------- */

    useEffect(() =>
    {
        let cancelled = false;

        let loadingTask:
            ReturnType<typeof pdfjs.getDocument> | null = null;

        async function loadPdf()
        {
            try
            {
                setLoading(true);
                setError("");
                setToc([]);
                setDocument(null);

                const task = pdfjs.getDocument({
                    url: getInlineSource(source),
                });

                loadingTask = task;

                const loadedDocument = await task.promise;

                if (cancelled)
                {
                    return;
                }

                setDocument(loadedDocument);

                /*
                 * First choice:
                 * use embedded PDF bookmarks, but validate them.
                 */

                let outline = await extractPdfOutline(
                    loadedDocument
                );

                /*
                 * Second choice:
                 * detect visual headings if the outline
                 * contains no usable entries.
                 */

                if (outline.length === 0)
                {
                    outline = await extractVisualHeadingFallback(
                        loadedDocument
                    );
                }

                /*
                 * No fake "Page 1, Page 2..." entries.
                 * If the PDF contains no reliable headings,
                 * show a clear empty state instead.
                 */

                if (!cancelled)
                {
                    setToc(outline);
                }
            }
            catch
            {
                if (!cancelled)
                {
                    setError(
                        "PDF tidak dapat dibuka. Periksa koneksi atau file materi."
                    );
                }
            }
            finally
            {
                if (!cancelled)
                {
                    setLoading(false);
                }
            }
        }

        void loadPdf();

        return () =>
        {
            cancelled = true;

            if (loadingTask)
            {
                void loadingTask.destroy();
            }
        };
    }, [source]);

    /* -----------------------------------------------------
       RENDER PDF PAGES
    ----------------------------------------------------- */

    useEffect(() =>
    {
        if (!document || !pageContainerRef.current)
        {
            return;
        }

        const pdfDocument = document;

        let cancelled = false;

        async function renderPages()
        {
            const containerWidth =
                pageContainerRef.current?.clientWidth ?? 900;

            for (
                let pageNumber = 1;
                pageNumber <= pdfDocument.numPages;
                pageNumber++
            )
            {
                if (cancelled)
                {
                    return;
                }

                const page = await pdfDocument.getPage(
                    pageNumber
                );

                const baseViewport = page.getViewport({
                    scale: 1,
                });

                const availableWidth = Math.max(
                    280,
                    containerWidth - 40
                );

                const scale = Math.min(
                    1.25,
                    availableWidth / baseViewport.width
                );

                const viewport = page.getViewport({
                    scale,
                });

                const canvas =
                    canvasRefs.current[pageNumber - 1];

                if (!canvas)
                {
                    continue;
                }

                const context = canvas.getContext("2d");

                if (!context)
                {
                    continue;
                }

                const pixelRatio =
                    window.devicePixelRatio || 1;

                canvas.width = Math.floor(
                    viewport.width * pixelRatio
                );

                canvas.height = Math.floor(
                    viewport.height * pixelRatio
                );

                canvas.style.width =
                    `${viewport.width}px`;

                canvas.style.height =
                    `${viewport.height}px`;

                context.setTransform(
                    pixelRatio,
                    0,
                    0,
                    pixelRatio,
                    0,
                    0
                );

                await page.render({
                    canvas,
                    canvasContext: context,
                    viewport,
                }).promise;
            }
        }

        void renderPages();

        return () =>
        {
            cancelled = true;
        };
    }, [document]);

    /* -----------------------------------------------------
       TOC NAVIGATION
    ----------------------------------------------------- */

    function goToPage(
        pageNumber: number,
        itemId: string
    )
    {
        setActiveTocId(itemId);

        const element = window.document.getElementById(
            `pdf-page-${pageNumber}`
        );

        element?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }

    /* -----------------------------------------------------
       RENDER
    ----------------------------------------------------- */

    return (
        <main
            className="pdfMaterialReader"
            data-resource-slug={slug}
        >

            {/* READER HEADER */}
            <header className="pdfReaderHeader">

                <div className="pdfReaderHeaderLeft">

                    <Link
                        href="/materi-modul"
                        className="pdfReaderBackLink"
                    >
                        <span
                            className="pdfReaderBackIcon"
                            aria-hidden="true"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                            >
                                <path
                                    d="M19 12H5M5 12L11 18M5 12L11 6"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>

                        <span>Kembali ke Materi</span>

                    </Link>

                    <div className="pdfReaderHeading">

                        <span className="pdfReaderEyebrow">
                            PEMBACA MATERI
                        </span>

                        <h1 className="pdfReaderTitle">
                            {title}
                        </h1>

                    </div>

                </div>

                <a
                    className="pdfReaderDownloadButton"
                    href={getDownloadSource(source)}
                    download
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M12 3V15M12 15L17 10M12 15L7 10M4 18V21H20V18"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>

                    Download PDF
                </a>

            </header>

            {/* READER CONTENT */}
            <div className="pdfReaderLayout">

                {/* TABLE OF CONTENTS */}
                <aside
                    className={`pdfReaderToc${tocOpen ? " is-open" : ""}`}
                >

                    <button
                        type="button"
                        className="pdfReaderTocToggle"
                        aria-expanded={tocOpen}
                        onClick={() =>
                            setTocOpen((open) => !open)
                        }
                    >
                        <span className="pdfReaderTocToggleLabel">

                            <span
                                className="pdfReaderTocIcon"
                                aria-hidden="true"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                >
                                    <path
                                        d="M9 5H20M9 12H20M9 19H20"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                    />

                                    <circle
                                        cx="4"
                                        cy="5"
                                        r="1"
                                        fill="currentColor"
                                    />

                                    <circle
                                        cx="4"
                                        cy="12"
                                        r="1"
                                        fill="currentColor"
                                    />

                                    <circle
                                        cx="4"
                                        cy="19"
                                        r="1"
                                        fill="currentColor"
                                    />
                                </svg>
                            </span>

                            <span className="pdfReaderTocTitle">
                                Daftar Isi
                            </span>

                            {toc.length > 0 && (
                                <span className="pdfReaderTocCount">
                                    {toc.length}
                                </span>
                            )}

                        </span>

                        <span
                            className="pdfReaderTocChevron"
                            aria-hidden="true"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                            >
                                <path
                                    d="M6 9L12 15L18 9"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>

                    </button>

                    {tocOpen && (
                        <nav
                            className="pdfReaderTocList"
                            aria-label="Daftar isi PDF"
                        >

                            {toc.length > 0 ? (
                                toc.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        className={[
                                            "pdfReaderTocItem",
                                            item.level === 0
                                                ? "is-section"
                                                : "",
                                            activeTocId === item.id
                                                ? "is-active"
                                                : "",
                                        ].filter(Boolean).join(" ")}
                                        data-level={item.level}
                                        aria-label={`${item.title}, halaman ${item.page}`}
                                        aria-current={
                                            activeTocId === item.id
                                                ? "location"
                                                : undefined
                                        }
                                        onClick={() =>
                                            goToPage(
                                                item.page,
                                                item.id
                                            )
                                        }
                                    >
                                        <span className="pdfReaderTocItemTitle">
                                            {item.title}
                                        </span>

                                        <small>{item.page}</small>
                                    </button>
                                ))
                            ) : (
                                <p className="pdfReaderTocEmpty">
                                    Daftar isi belum dapat dikenali
                                    dari struktur dokumen ini.
                                    Kamu tetap dapat membaca seluruh
                                    halaman PDF di sebelah kanan.
                                </p>
                            )}

                        </nav>
                    )}

                </aside>

                {/* PDF DOCUMENT */}
                <section
                    className="pdfReaderDocument"
                    aria-label="Isi dokumen PDF"
                >

                    {loading && (
                        <div className="pdfReaderMessage">
                            Membuka PDF...
                        </div>
                    )}

                    {error && (
                        <div
                            className="pdfReaderError"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    {document && (
                        <div
                            className="pdfReaderPages"
                            ref={pageContainerRef}
                        >

                            {Array.from(
                                { length: document.numPages },
                                (_, index) => (
                                    <article
                                        className="pdfReaderPage"
                                        id={`pdf-page-${index + 1}`}
                                        key={index}
                                    >

                                        <span className="pdfReaderPageNumber">
                                            Halaman {index + 1}
                                        </span>

                                        <canvas
                                            ref={(element) =>
                                            {
                                                canvasRefs.current[index] =
                                                    element;
                                            }}
                                        />

                                    </article>
                                )
                            )}

                        </div>
                    )}

                </section>

            </div>

        </main>
    );
}
