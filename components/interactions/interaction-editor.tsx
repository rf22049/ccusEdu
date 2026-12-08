
"use client";

import type { ReactElement } from "react";

import type {
    InteractionKind,
    SlideInteractionTool,
} from "@/lib/materials";

import {
    INTERACTION_REGISTRY,
    getInteractionDefaults,
    getInteractionListDefaults,
    parseJsonObjectSetting,
    parseJsonSetting,
    type ChoiceOption,
    type DecisionChoice,
    type DragDropItem,
    type ExploreItem,
    type HotspotItem,
    type ProcessStep,
    type ScenarioDefinition,
    type M2EmissionSource,
    type M2GasLabel,
    type M2ConditioningStep,
    type M2TechnologyCard,
    type M2SourceProfile,
    type M2Placement,
    type M3DiscoveryPoint,
    type M3Placement,
} from "@/lib/interactions/registry";


type Props = {
    tool: SlideInteractionTool;
    onChange: (patch: Partial<SlideInteractionTool>) => void;
};


type FieldProps = {
    label: string;
    value: string;
    placeholder?: string;
    multiline?: boolean;
    rows?: number;
    onChange: (value: string) => void;
};


function TextField({
    label,
    value,
    placeholder,
    multiline = false,
    rows = 3,
    onChange,
}: FieldProps)
{
    return (
        <label className="admin-interaction-field">
            <span>{label}</span>

            {multiline ? (
                <textarea
                    rows={rows}
                    value={value}
                    placeholder={placeholder}
                    onChange={(event) => onChange(event.target.value)}
                />
            ) : (
                <input
                    value={value}
                    placeholder={placeholder}
                    onChange={(event) => onChange(event.target.value)}
                />
            )}
        </label>
    );
}


function NumberField({
    label,
    value,
    min,
    max,
    onChange,
}: {
    label: string;
    value: number;
    min?: number;
    max?: number;
    onChange: (value: number) => void;
})
{
    return (
        <label className="admin-interaction-field">
            <span>{label}</span>

            <input
                type="number"
                value={value}
                min={min}
                max={max}
                onChange={(event) =>
                {
                    const next = Number(event.target.value);

                    if (Number.isFinite(next))
                    {
                        onChange(next);
                    }
                }}
            />
        </label>
    );
}


function createItemId(prefix: string)
{
    return `${prefix}-${crypto.randomUUID()}`;
}


export default function InteractionEditor({
    tool,
    onChange,
}: Props)
{
    const definition = INTERACTION_REGISTRY[tool.interactionType];
    const settings = tool.settings ?? {};


    function updateSetting(
        key: string,
        value: string | number | boolean | null
    )
    {
        onChange({
            settings: {
                ...settings,
                [key]: value,
            },
        });
    }


    function updateJsonSetting<T>(key: string, value: T[])
    {
        updateSetting(key, JSON.stringify(value));
    }


    function changeType(type: InteractionKind)
    {
        const next = INTERACTION_REGISTRY[type];

        onChange({
            interactionType: type,
            title: next.defaultTitle,
            instructions: next.defaultInstructions,
            settings: getInteractionDefaults(type),
        });
    }


    /* =====================================================
       CLICK & EXPLORE
    ===================================================== */

    function renderClickExplore()
    {
        const items = parseJsonSetting<ExploreItem>(
            settings,
            "items",
            getInteractionListDefaults<ExploreItem>(
                tool.interactionType,
                "items"
            )
        );

        const updateItem = (
            index: number,
            patch: Partial<ExploreItem>
        ) =>
        {
            updateJsonSetting(
                "items",
                items.map((item, itemIndex) =>
                    itemIndex === index
                        ? { ...item, ...patch }
                        : item
                )
            );
        };


        return (
            <div className="admin-interaction-item-list">

                {items.map((item, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={item.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>Objek {index + 1}</strong>

                            <button
                                type="button"
                                className="admin-interaction-remove"
                                disabled={items.length <= 1}
                                onClick={() =>
                                    updateJsonSetting(
                                        "items",
                                        items.filter(
                                            (_, itemIndex) =>
                                                itemIndex !== index
                                        )
                                    )
                                }
                            >
                                Hapus
                            </button>
                        </div>


                        <TextField
                            label="Nama objek"
                            value={item.label}
                            onChange={(value) =>
                                updateItem(index, { label: value })
                            }
                        />


                        <TextField
                            label="Penjelasan saat diklik"
                            value={item.description}
                            multiline
                            onChange={(value) =>
                                updateItem(index, {
                                    description: value,
                                })
                            }
                        />

                    </div>
                ))}


                <button
                    type="button"
                    className="admin-interaction-add"
                    onClick={() =>
                        updateJsonSetting("items", [
                            ...items,
                            {
                                id: createItemId("explore"),
                                label: "Objek baru",
                                description: "Tuliskan penjelasan objek ini.",
                            },
                        ])
                    }
                >
                    + Tambah Objek
                </button>

            </div>
        );
    }


    /* =====================================================
       IMAGE HOTSPOT
    ===================================================== */

    function renderImageHotspot()
    {
        const hotspots = parseJsonSetting<HotspotItem>(
            settings,
            "hotspots",
            getInteractionListDefaults<HotspotItem>(
                tool.interactionType,
                "hotspots"
            )
        );


        const updateHotspot = (
            index: number,
            patch: Partial<HotspotItem>
        ) =>
        {
            updateJsonSetting(
                "hotspots",
                hotspots.map((hotspot, hotspotIndex) =>
                    hotspotIndex === index
                        ? { ...hotspot, ...patch }
                        : hotspot
                )
            );
        };


        return (
            <div className="admin-interaction-item-list">

                <div className="admin-interaction-hotspot-preview">

                    <svg
                        viewBox="0 0 640 300"
                        role="img"
                        aria-label="Pratinjau potongan lapisan geologi"
                    >
                        <rect
                            width="640"
                            height="300"
                            rx="16"
                            fill="#E9F5FA"
                        />

                        <path
                            d="M0 75 Q110 45 220 75 T440 72 T640 70 V130 H0Z"
                            fill="#78B96D"
                        />

                        <path
                            d="M0 120 Q125 95 250 125 T500 115 T640 120 V175 H0Z"
                            fill="#D6B477"
                        />

                        <path
                            d="M0 170 Q125 145 250 175 T500 165 T640 170 V230 H0Z"
                            fill="#AA8055"
                        />

                        <path
                            d="M0 225 Q140 205 280 230 T540 220 T640 225 V300 H0Z"
                            fill="#806448"
                        />

                        <path
                            d="M320 15 V210"
                            stroke="#456C83"
                            strokeWidth="13"
                            strokeLinecap="round"
                        />

                        <path
                            d="M320 160 C270 180 265 215 320 228 C375 215 370 180 320 160Z"
                            fill="#61C9D8"
                            stroke="#1685C5"
                            strokeWidth="3"
                        />

                        <text
                            x="320"
                            y="205"
                            fill="#073B65"
                            fontSize="18"
                            fontWeight="800"
                            textAnchor="middle"
                        >
                            CO₂
                        </text>

                    </svg>


                    {hotspots.map((hotspot, index) => (
                        <span
                            key={hotspot.id}
                            className="admin-interaction-hotspot-marker"
                            style={{
                                left: `${Math.max(
                                    3,
                                    Math.min(97, hotspot.x)
                                )}%`,
                                top: `${Math.max(
                                    3,
                                    Math.min(97, hotspot.y)
                                )}%`,
                            }}
                        >
                            {index + 1}
                        </span>
                    ))}

                </div>


                <p className="admin-interaction-help">
                    Posisi X dan Y memakai persentase dari area ilustrasi
                    sementara. Marker dapat tetap digunakan ketika SVG
                    diganti gambar final.
                </p>


                {hotspots.map((hotspot, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={hotspot.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>Hotspot {index + 1}</strong>

                            <button
                                type="button"
                                className="admin-interaction-remove"
                                disabled={hotspots.length <= 1}
                                onClick={() =>
                                    updateJsonSetting(
                                        "hotspots",
                                        hotspots.filter(
                                            (_, itemIndex) =>
                                                itemIndex !== index
                                        )
                                    )
                                }
                            >
                                Hapus
                            </button>
                        </div>


                        <TextField
                            label="Nama hotspot"
                            value={hotspot.label}
                            onChange={(value) =>
                                updateHotspot(index, {
                                    label: value,
                                })
                            }
                        />


                        <TextField
                            label="Penjelasan hotspot"
                            value={hotspot.description}
                            multiline
                            onChange={(value) =>
                                updateHotspot(index, {
                                    description: value,
                                })
                            }
                        />


                        <div className="admin-interaction-grid-two">

                            <NumberField
                                label="Posisi X (%)"
                                value={hotspot.x}
                                min={0}
                                max={100}
                                onChange={(value) =>
                                    updateHotspot(index, {
                                        x: Math.max(
                                            0,
                                            Math.min(100, value)
                                        ),
                                    })
                                }
                            />


                            <NumberField
                                label="Posisi Y (%)"
                                value={hotspot.y}
                                min={0}
                                max={100}
                                onChange={(value) =>
                                    updateHotspot(index, {
                                        y: Math.max(
                                            0,
                                            Math.min(100, value)
                                        ),
                                    })
                                }
                            />

                        </div>

                    </div>
                ))}


                <button
                    type="button"
                    className="admin-interaction-add"
                    onClick={() =>
                        updateJsonSetting("hotspots", [
                            ...hotspots,
                            {
                                id: createItemId("hotspot"),
                                label: "Hotspot baru",
                                description: "Tuliskan penjelasan titik ini.",
                                x: 50,
                                y: 50,
                            },
                        ])
                    }
                >
                    + Tambah Hotspot
                </button>

            </div>
        );
    }


    /* =====================================================
       DRAG AND DROP
    ===================================================== */

    function renderDragDrop()
    {
        const items = parseJsonSetting<DragDropItem>(
            settings,
            "items",
            getInteractionListDefaults<DragDropItem>(
                tool.interactionType,
                "items"
            )
        );


        const updateItem = (
            index: number,
            patch: Partial<DragDropItem>
        ) =>
        {
            updateJsonSetting(
                "items",
                items.map((item, itemIndex) =>
                    itemIndex === index
                        ? { ...item, ...patch }
                        : item
                )
            );
        };


        return (
            <div className="admin-interaction-item-list">

                <TextField
                    label="Nama area tujuan"
                    value={String(settings.targetLabel ?? "")}
                    onChange={(value) =>
                        updateSetting("targetLabel", value)
                    }
                />


                {items.map((item, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={item.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>Objek {index + 1}</strong>

                            <button
                                type="button"
                                className="admin-interaction-remove"
                                disabled={items.length <= 1}
                                onClick={() =>
                                {
                                    const nextItems = items.filter(
                                        (_, itemIndex) =>
                                            itemIndex !== index
                                    );

                                    if (
                                        nextItems.length > 0
                                        && !nextItems.some(
                                            (entry) => entry.accepted
                                        )
                                    )
                                    {
                                        nextItems[0] = {
                                            ...nextItems[0],
                                            accepted: true,
                                        };
                                    }

                                    updateJsonSetting(
                                        "items",
                                        nextItems
                                    );
                                }}
                            >
                                Hapus
                            </button>
                        </div>


                        <TextField
                            label="Label objek"
                            value={item.label}
                            onChange={(value) =>
                                updateItem(index, { label: value })
                            }
                        />


                        <TextField
                            label="Feedback objek ini"
                            value={item.feedback}
                            multiline
                            onChange={(value) =>
                                updateItem(index, {
                                    feedback: value,
                                })
                            }
                        />


                        <label className="admin-interaction-checkbox">

                            <input
                                type="checkbox"
                                checked={item.accepted}
                                onChange={(event) =>
                                {
                                    const acceptedCount =
                                        items.filter(
                                            (entry) => entry.accepted
                                        ).length;

                                    if (
                                        !event.target.checked
                                        && item.accepted
                                        && acceptedCount <= 1
                                    )
                                    {
                                        return;
                                    }

                                    updateItem(index, {
                                        accepted: event.target.checked,
                                    });
                                }}
                            />

                            <span>
                                Objek diterima di area tujuan
                            </span>

                        </label>

                    </div>
                ))}


                <button
                    type="button"
                    className="admin-interaction-add"
                    onClick={() =>
                        updateJsonSetting("items", [
                            ...items,
                            {
                                id: createItemId("drag-item"),
                                label: "Objek baru",
                                accepted: false,
                                feedback: "Berikan feedback untuk objek ini.",
                            },
                        ])
                    }
                >
                    + Tambah Objek
                </button>


                <TextField
                    label="Feedback ketika semua objek benar"
                    value={String(settings.successFeedback ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("successFeedback", value)
                    }
                />

            </div>
        );
    }


    /* =====================================================
       SEQUENCE BUILDER
    ===================================================== */

    function renderSequence()
    {
        const steps = parseJsonSetting<ProcessStep>(
            settings,
            "steps",
            getInteractionListDefaults<ProcessStep>(
                tool.interactionType,
                "steps"
            )
        );


        const updateStep = (
            index: number,
            patch: Partial<ProcessStep>
        ) =>
        {
            updateJsonSetting(
                "steps",
                steps.map((step, stepIndex) =>
                    stepIndex === index
                        ? { ...step, ...patch }
                        : step
                )
            );
        };


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Urutkan daftar ini sesuai urutan yang benar.
                    Siswa akan menerima daftar yang diacak.
                </p>


                {steps.map((step, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={step.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>Tahap benar {index + 1}</strong>

                            <button
                                type="button"
                                className="admin-interaction-remove"
                                disabled={steps.length <= 1}
                                onClick={() =>
                                    updateJsonSetting(
                                        "steps",
                                        steps.filter(
                                            (_, itemIndex) =>
                                                itemIndex !== index
                                        )
                                    )
                                }
                            >
                                Hapus
                            </button>
                        </div>


                        <TextField
                            label="Nama tahap"
                            value={step.title}
                            onChange={(value) =>
                                updateStep(index, { title: value })
                            }
                        />


                        <TextField
                            label="Penjelasan tahap"
                            value={step.description}
                            multiline
                            onChange={(value) =>
                                updateStep(index, {
                                    description: value,
                                })
                            }
                        />

                    </div>
                ))}


                <button
                    type="button"
                    className="admin-interaction-add"
                    onClick={() =>
                        updateJsonSetting("steps", [
                            ...steps,
                            {
                                id: createItemId("sequence-step"),
                                title: "Tahap baru",
                                description: "Jelaskan tahap ini.",
                            },
                        ])
                    }
                >
                    + Tambah Tahap
                </button>


                <TextField
                    label="Feedback ketika urutan benar"
                    value={String(settings.successFeedback ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("successFeedback", value)
                    }
                />


                <TextField
                    label="Feedback ketika urutan belum benar"
                    value={String(settings.retryFeedback ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("retryFeedback", value)
                    }
                />

            </div>
        );
    }


    /* =====================================================
       MULTIPLE CHOICE & QUIZ
    ===================================================== */

    function renderChoiceOptions()
    {
        const options = parseJsonSetting<ChoiceOption>(
            settings,
            "options",
            getInteractionListDefaults<ChoiceOption>(
                tool.interactionType,
                "options"
            )
        );

        const isQuiz =
            tool.interactionType === "quiz-feedback";


        const updateOption = (
            index: number,
            patch: Partial<ChoiceOption>
        ) =>
        {
            updateJsonSetting(
                "options",
                options.map((option, optionIndex) =>
                {
                    if (optionIndex !== index)
                    {
                        return patch.correct
                            ? { ...option, correct: false }
                            : option;
                    }

                    return {
                        ...option,
                        ...patch,
                    };
                })
            );
        };


        return (
            <div className="admin-interaction-item-list">

                <TextField
                    label="Pertanyaan"
                    value={String(settings.question ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("question", value)
                    }
                />


                {options.map((option, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={option.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>Opsi {index + 1}</strong>

                            <button
                                type="button"
                                className="admin-interaction-remove"
                                disabled={options.length <= 2}
                                onClick={() =>
                                {
                                    const nextOptions = options.filter(
                                        (_, optionIndex) =>
                                            optionIndex !== index
                                    );

                                    if (
                                        !nextOptions.some(
                                            (entry) => entry.correct
                                        )
                                    )
                                    {
                                        nextOptions[0] = {
                                            ...nextOptions[0],
                                            correct: true,
                                        };
                                    }

                                    updateJsonSetting(
                                        "options",
                                        nextOptions
                                    );
                                }}
                            >
                                Hapus
                            </button>
                        </div>


                        <TextField
                            label="Teks pilihan"
                            value={option.label}
                            onChange={(value) =>
                                updateOption(index, { label: value })
                            }
                        />


                        <TextField
                            label={
                                isQuiz
                                    ? "Feedback untuk pilihan ini"
                                    : "Penjelasan pilihan ini"
                            }
                            value={option.feedback}
                            multiline
                            onChange={(value) =>
                                updateOption(index, {
                                    feedback: value,
                                })
                            }
                        />


                        <label className="admin-interaction-checkbox">

                            <input
                                type="radio"
                                name={`interaction-correct-${tool.id}`}
                                checked={option.correct}
                                onChange={() =>
                                    updateOption(index, {
                                        correct: true,
                                    })
                                }
                            />

                            <span>
                                Jawaban yang benar
                            </span>

                        </label>

                    </div>
                ))}


                <button
                    type="button"
                    className="admin-interaction-add"
                    onClick={() =>
                        updateJsonSetting("options", [
                            ...options,
                            {
                                id: createItemId("option"),
                                label: "Pilihan baru",
                                correct: false,
                                feedback: "Tuliskan feedback untuk pilihan ini.",
                            },
                        ])
                    }
                >
                    + Tambah Pilihan
                </button>


                <TextField
                    label={
                        isQuiz
                            ? "Feedback jawaban benar"
                            : "Feedback umum ketika benar"
                    }
                    value={String(settings.successFeedback ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("successFeedback", value)
                    }
                />


                <TextField
                    label={
                        isQuiz
                            ? "Feedback ketika jawaban salah"
                            : "Feedback ketika jawaban belum tepat"
                    }
                    value={String(settings.retryFeedback ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("retryFeedback", value)
                    }
                />

            </div>
        );
    }


    /* =====================================================
       DECISION PATH
    ===================================================== */

    function renderDecisionPath()
    {
        const choices = parseJsonSetting<DecisionChoice>(
            settings,
            "choices",
            getInteractionListDefaults<DecisionChoice>(
                tool.interactionType,
                "choices"
            )
        );


        const updateChoice = (
            index: number,
            patch: Partial<DecisionChoice>
        ) =>
        {
            updateJsonSetting(
                "choices",
                choices.map((choice, choiceIndex) =>
                    choiceIndex === index
                        ? { ...choice, ...patch }
                        : choice
                )
            );
        };


        return (
            <div className="admin-interaction-item-list">

                <TextField
                    label="Situasi / Skenario Keputusan"
                    value={String(settings.scenario ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("scenario", value)
                    }
                />


                {choices.map((choice, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={choice.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>Keputusan {index + 1}</strong>

                            <button
                                type="button"
                                className="admin-interaction-remove"
                                disabled={choices.length <= 2}
                                onClick={() =>
                                {
                                    const nextChoices = choices.filter(
                                        (_, choiceIndex) =>
                                            choiceIndex !== index
                                    );

                                    if (
                                        !nextChoices.some(
                                            (entry) => entry.recommended
                                        )
                                    )
                                    {
                                        nextChoices[0] = {
                                            ...nextChoices[0],
                                            recommended: true,
                                        };
                                    }

                                    updateJsonSetting(
                                        "choices",
                                        nextChoices
                                    );
                                }}
                            >
                                Hapus
                            </button>
                        </div>


                        <TextField
                            label="Teks pilihan tindakan"
                            value={choice.label}
                            onChange={(value) =>
                                updateChoice(index, {
                                    label: value,
                                })
                            }
                        />


                        <TextField
                            label="Konsekuensi keputusan"
                            value={choice.consequence}
                            multiline
                            onChange={(value) =>
                                updateChoice(index, {
                                    consequence: value,
                                })
                            }
                        />


                        <TextField
                            label="Feedback"
                            value={choice.feedback}
                            multiline
                            onChange={(value) =>
                                updateChoice(index, {
                                    feedback: value,
                                })
                            }
                        />


                        <label className="admin-interaction-checkbox">

                            <input
                                type="radio"
                                name={`interaction-recommended-${tool.id}`}
                                checked={choice.recommended}
                                onChange={() =>
                                    updateJsonSetting(
                                        "choices",
                                        choices.map((entry, entryIndex) => ({
                                            ...entry,
                                            recommended: entryIndex === index,
                                        }))
                                    )
                                }
                            />

                            <span>
                                Jadikan rekomendasi pembelajaran
                            </span>

                        </label>

                    </div>
                ))}


                <button
                    type="button"
                    className="admin-interaction-add"
                    onClick={() =>
                        updateJsonSetting("choices", [
                            ...choices,
                            {
                                id: createItemId("decision"),
                                label: "Pilihan baru",
                                consequence: "Tuliskan konsekuensinya.",
                                feedback: "Tuliskan feedback.",
                                recommended: false,
                            },
                        ])
                    }
                >
                    + Tambah Pilihan Keputusan
                </button>

            </div>
        );
    }


    /* =====================================================
       SCENARIO & COMPARE
    ===================================================== */

    function renderScenarioCompare()
    {
        const scenarioA = parseJsonObjectSetting<ScenarioDefinition>(
            settings,
            "scenarioA",
            {
                title: "Skenario A",
                description: "",
            }
        );

        const scenarioB = parseJsonObjectSetting<ScenarioDefinition>(
            settings,
            "scenarioB",
            {
                title: "Skenario B",
                description: "",
            }
        );


        return (
            <div className="admin-interaction-item-list">

                <TextField
                    label="Pertanyaan perbandingan"
                    value={String(settings.comparisonPrompt ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("comparisonPrompt", value)
                    }
                />


                <div className="admin-interaction-item-card">

                    <strong>Skenario A</strong>

                    <TextField
                        label="Judul skenario A"
                        value={scenarioA.title}
                        onChange={(value) =>
                            updateSetting(
                                "scenarioA",
                                JSON.stringify({
                                    ...scenarioA,
                                    title: value,
                                })
                            )
                        }
                    />

                    <TextField
                        label="Deskripsi skenario A"
                        value={scenarioA.description}
                        multiline
                        onChange={(value) =>
                            updateSetting(
                                "scenarioA",
                                JSON.stringify({
                                    ...scenarioA,
                                    description: value,
                                })
                            )
                        }
                    />

                </div>


                <div className="admin-interaction-item-card">

                    <strong>Skenario B</strong>

                    <TextField
                        label="Judul skenario B"
                        value={scenarioB.title}
                        onChange={(value) =>
                            updateSetting(
                                "scenarioB",
                                JSON.stringify({
                                    ...scenarioB,
                                    title: value,
                                })
                            )
                        }
                    />

                    <TextField
                        label="Deskripsi skenario B"
                        value={scenarioB.description}
                        multiline
                        onChange={(value) =>
                            updateSetting(
                                "scenarioB",
                                JSON.stringify({
                                    ...scenarioB,
                                    description: value,
                                })
                            )
                        }
                    />

                </div>


                <TextField
                    label="Panduan kesimpulan perbandingan"
                    value={String(settings.comparisonFeedback ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("comparisonFeedback", value)
                    }
                />

            </div>
        );
    }


    /* =====================================================
       PROCESS ANIMATION
    ===================================================== */

    function renderProcessAnimation()
    {
        const steps = parseJsonSetting<ProcessStep>(
            settings,
            "steps",
            getInteractionListDefaults<ProcessStep>(
                tool.interactionType,
                "steps"
            )
        );


        const updateStep = (
            index: number,
            patch: Partial<ProcessStep>
        ) =>
        {
            updateJsonSetting(
                "steps",
                steps.map((step, stepIndex) =>
                    stepIndex === index
                        ? { ...step, ...patch }
                        : step
                )
            );
        };


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Siswa akan melihat diagram proses dan menelusuri
                    langkah-langkah ini satu per satu.
                </p>


                {steps.map((step, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={step.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>Langkah {index + 1}</strong>

                            <button
                                type="button"
                                className="admin-interaction-remove"
                                disabled={steps.length <= 1}
                                onClick={() =>
                                    updateJsonSetting(
                                        "steps",
                                        steps.filter(
                                            (_, stepIndex) =>
                                                stepIndex !== index
                                        )
                                    )
                                }
                            >
                                Hapus
                            </button>
                        </div>


                        <TextField
                            label="Judul langkah"
                            value={step.title}
                            onChange={(value) =>
                                updateStep(index, {
                                    title: value,
                                })
                            }
                        />


                        <TextField
                            label="Penjelasan langkah"
                            value={step.description}
                            multiline
                            onChange={(value) =>
                                updateStep(index, {
                                    description: value,
                                })
                            }
                        />

                    </div>
                ))}


                <button
                    type="button"
                    className="admin-interaction-add"
                    onClick={() =>
                        updateJsonSetting("steps", [
                            ...steps,
                            {
                                id: createItemId("process-step"),
                                title: "Langkah baru",
                                description: "Tuliskan penjelasan langkah ini.",
                            },
                        ])
                    }
                >
                    + Tambah Langkah
                </button>


                <TextField
                    label="Feedback ketika proses selesai"
                    value={String(settings.completionFeedback ?? "")}
                    multiline
                    onChange={(value) =>
                        updateSetting("completionFeedback", value)
                    }
                />

            </div>
        );
    }


    /* =====================================================
       SLIDER SIMULATION
    ===================================================== */

    function renderSliderSimulation()
    {
        const min = Number(settings.min ?? 0);
        const max = Number(settings.max ?? 100);
        const initial = Number(settings.initial ?? 50);


        return (
            <div className="admin-interaction-item-list">

                <TextField
                    label="Nama parameter"
                    value={String(settings.variableLabel ?? "")}
                    onChange={(value) =>
                        updateSetting("variableLabel", value)
                    }
                />


                <div className="admin-interaction-grid-two">

                    <NumberField
                        label="Nilai minimum"
                        value={Number.isFinite(min) ? min : 0}
                        onChange={(value) =>
                            updateSetting("min", value)
                        }
                    />

                    <NumberField
                        label="Nilai maksimum"
                        value={Number.isFinite(max) ? max : 100}
                        onChange={(value) =>
                            updateSetting("max", value)
                        }
                    />

                    <NumberField
                        label="Nilai awal"
                        value={Number.isFinite(initial) ? initial : 50}
                        onChange={(value) =>
                            updateSetting("initial", value)
                        }
                    />

                    <TextField
                        label="Satuan"
                        value={String(settings.unit ?? "%")}
                        onChange={(value) =>
                            updateSetting("unit", value)
                        }
                    />

                </div>


                <div className="admin-interaction-item-card">

                    <strong>Feedback berdasarkan rentang</strong>

                    <div className="admin-interaction-grid-two">

                        <NumberField
                            label="Batas rentang rendah"
                            value={Number(settings.lowThreshold ?? 34)}
                            onChange={(value) =>
                                updateSetting("lowThreshold", value)
                            }
                        />

                        <NumberField
                            label="Batas rentang tinggi"
                            value={Number(settings.highThreshold ?? 67)}
                            onChange={(value) =>
                                updateSetting("highThreshold", value)
                            }
                        />

                    </div>


                    <TextField
                        label="Label rentang rendah"
                        value={String(settings.lowLabel ?? "Rendah")}
                        onChange={(value) =>
                            updateSetting("lowLabel", value)
                        }
                    />

                    <TextField
                        label="Feedback rentang rendah"
                        value={String(settings.lowFeedback ?? "")}
                        multiline
                        onChange={(value) =>
                            updateSetting("lowFeedback", value)
                        }
                    />

                    <TextField
                        label="Label rentang sedang"
                        value={String(settings.mediumLabel ?? "Sedang")}
                        onChange={(value) =>
                            updateSetting("mediumLabel", value)
                        }
                    />

                    <TextField
                        label="Feedback rentang sedang"
                        value={String(settings.mediumFeedback ?? "")}
                        multiline
                        onChange={(value) =>
                            updateSetting("mediumFeedback", value)
                        }
                    />

                    <TextField
                        label="Label rentang tinggi"
                        value={String(settings.highLabel ?? "Tinggi")}
                        onChange={(value) =>
                            updateSetting("highLabel", value)
                        }
                    />

                    <TextField
                        label="Feedback rentang tinggi"
                        value={String(settings.highFeedback ?? "")}
                        multiline
                        onChange={(value) =>
                            updateSetting("highFeedback", value)
                        }
                    />

                </div>

            </div>
        );
    }

    function renderCo2BubbleDiscover()
    {
        const items = parseJsonSetting<ExploreItem>(
            settings,
            "items",
            getInteractionListDefaults<ExploreItem>(
                tool.interactionType,
                "items"
            )
        );


        function updateItem(
            index: number,
            patch: Partial<ExploreItem>
        )
        {
            updateJsonSetting(
                "items",
                items.map((item, itemIndex) =>
                    itemIndex === index
                        ? { ...item, ...patch }
                        : item
                )
            );
        }


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Atur empat informasi yang akan ditemukan
                    siswa melalui gelembung CO₂. Posisi dan
                    animasi gelembung sudah ditentukan oleh desain.
                </p>


                {items.map((item, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={item.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>
                                Gelembung {index + 1}
                            </strong>
                        </div>


                        <TextField
                            label="Judul Informasi"
                            value={item.label}
                            onChange={(value) =>
                                updateItem(index, {
                                    label: value,
                                })
                            }
                        />


                        <TextField
                            label="Penjelasan"
                            value={item.description}
                            multiline
                            rows={4}
                            onChange={(value) =>
                                updateItem(index, {
                                    description: value,
                                })
                            }
                        />

                    </div>
                ))}

            </div>
        );
    }

    function renderGreenhouseSlider()
    {
        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Tiga ilustrasi atmosfer digunakan secara otomatis.
                    Admin hanya mengatur label kondisi dan kesimpulan.
                    Tidak ada parameter suhu kuantitatif.
                </p>


                <div className="admin-interaction-item-card">

                    <strong>
                        Kondisi Emisi
                    </strong>


                    <TextField
                        label="Label emisi rendah"
                        value={String(
                            settings.lowLabel ?? "Emisi lebih rendah"
                        )}
                        onChange={(value) =>
                            updateSetting("lowLabel", value)
                        }
                    />


                    <TextField
                        label="Label emisi sedang"
                        value={String(
                            settings.mediumLabel ?? "Emisi sedang"
                        )}
                        onChange={(value) =>
                            updateSetting("mediumLabel", value)
                        }
                    />


                    <TextField
                        label="Label emisi tinggi"
                        value={String(
                            settings.highLabel ?? "Emisi lebih tinggi"
                        )}
                        onChange={(value) =>
                            updateSetting("highLabel", value)
                        }
                    />

                </div>


                <TextField
                    label="Kesimpulan Setelah Eksplorasi"
                    value={String(
                        settings.completionFeedback ?? ""
                    )}
                    multiline
                    rows={4}
                    onChange={(value) =>
                        updateSetting(
                            "completionFeedback",
                            value
                        )
                    }
                />

            </div>
        );
    }

    function renderCcsProcessDiagram()
    {
        const steps = parseJsonSetting<ProcessStep>(
            settings,
            "steps",
            getInteractionListDefaults<ProcessStep>(
                tool.interactionType,
                "steps"
            )
        ).slice(0, 3);


        function updateStep(
            index: number,
            patch: Partial<ProcessStep>
        )
        {
            updateJsonSetting(
                "steps",
                steps.map((step, stepIndex) =>
                    stepIndex === index
                        ? { ...step, ...patch }
                        : step
                )
            );
        }


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Diagram ini memiliki tiga tahapan tetap:
                    Capture, Transport, dan Storage.
                    Admin dapat mengubah judul dan penjelasannya,
                    tetapi jumlah proses tetap tiga.
                </p>


                {steps.map((step, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={step.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>
                                Tahapan {index + 1}
                            </strong>
                        </div>


                        <TextField
                            label="Nama Proses"
                            value={step.title}
                            onChange={(value) =>
                                updateStep(index, {
                                    title: value,
                                })
                            }
                        />


                        <TextField
                            label="Penjelasan Proses"
                            value={step.description}
                            multiline
                            rows={4}
                            onChange={(value) =>
                                updateStep(index, {
                                    description: value,
                                })
                            }
                        />

                    </div>
                ))}


                <TextField
                    label="Kesimpulan"
                    value={String(
                        settings.completionFeedback
                        ?? "Capture, Transport, dan Storage merupakan tiga proses utama dalam CCS."
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting(
                            "completionFeedback",
                            value
                        )
                    }
                />

            </div>
        );
    }

    /* =====================================================
    MATERI 02 — EMISSION SOURCE EDITOR
    ===================================================== */

    function renderM2EmissionSource()
    {
        const sources = parseJsonSetting<M2EmissionSource>(
            settings,
            "sources",
            getInteractionListDefaults<M2EmissionSource>(
                tool.interactionType,
                "sources"
            )
        );


        function updateSource(
            index: number,
            patch: Partial<M2EmissionSource>
        )
        {
            updateJsonSetting(
                "sources",
                sources.map((source, sourceIndex) =>
                    sourceIndex === index
                        ? { ...source, ...patch }
                        : source
                )
            );
        }


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Edit informasi yang muncul ketika siswa
                    menekan tanda seru pada setiap fasilitas.
                    Posisi pin tetap mengikuti ilustrasi.
                </p>


                {sources.map((source, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={source.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>
                                Pin Sumber Emisi {index + 1}
                            </strong>
                        </div>


                        <TextField
                            label="Nama fasilitas"
                            value={source.title}
                            onChange={(value) =>
                                updateSource(index, {
                                    title: value,
                                })
                            }
                        />


                        <TextField
                            label="Isi Popup / Penjelasan"
                            value={source.description}
                            multiline
                            rows={4}
                            onChange={(value) =>
                                updateSource(index, {
                                    description: value,
                                })
                            }
                        />

                    </div>
                ))}


                <TextField
                    label="Insight Setelah Semua Pin Dibuka"
                    value={String(
                        settings.completionFeedback ?? ""
                    )}
                    multiline
                    rows={3}
                    onChange={(value) =>
                        updateSetting(
                            "completionFeedback",
                            value
                        )
                    }
                />

            </div>
        );
    }

    /* =====================================================
    MATERI 02 — CO₂ CAPTURE EDITOR
    ===================================================== */

    function renderM2CaptureDrag()
    {
        const gasLabels = parseJsonSetting<M2GasLabel>(
            settings,
            "gasLabels",
            getInteractionListDefaults<M2GasLabel>(
                tool.interactionType,
                "gasLabels"
            )
        );


        function updateGasLabel(
            index: number,
            label: string
        )
        {
            updateJsonSetting(
                "gasLabels",
                gasLabels.map((gas, gasIndex) =>
                    gasIndex === index
                        ? { ...gas, label }
                        : gas
                )
            );
        }


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Atur tulisan di dalam gelembung gas.
                    Warna, jumlah, posisi, dan bentuk gelembung
                    tetap ditentukan oleh desain interaction.
                </p>


                {gasLabels.map((gas, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={gas.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>
                                {gas.kind === "co2"
                                    ? "Gelembung Merah"
                                    : gas.kind === "nitrogen"
                                        ? "Gelembung Biru"
                                        : "Gelembung Hijau"}
                            </strong>
                        </div>


                        <TextField
                            label="Tulisan di dalam gelembung"
                            value={gas.label}
                            onChange={(value) =>
                                updateGasLabel(index, value)
                            }
                        />

                    </div>
                ))}


                <TextField
                    label="Label Area Penangkap"
                    value={String(
                        settings.targetLabel ?? "CO₂ CAPTURE"
                    )}
                    onChange={(value) =>
                        updateSetting("targetLabel", value)
                    }
                />


                <TextField
                    label="Feedback Ketika CO₂ Berhasil Ditangkap"
                    value={String(
                        settings.successFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting("successFeedback", value)
                    }
                />


                <TextField
                    label="Feedback Ketika Gas Salah Dimasukkan"
                    value={String(
                        settings.wrongGasFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting("wrongGasFeedback", value)
                    }
                />


                <TextField
                    label="Feedback Ketika CO₂ Belum Masuk Target"
                    value={String(
                        settings.missedTargetFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting("missedTargetFeedback", value)
                    }
                />


                <TextField
                    label="Insight Setelah Selesai"
                    value={String(
                        settings.completionFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting("completionFeedback", value)
                    }
                />

            </div>
        );
    }

    /* =====================================================
    MATERI 02 — CONDITIONING ORDER EDITOR
    ===================================================== */

    function renderM2Conditioning()
    {
        const steps = parseJsonSetting<M2ConditioningStep>(
            settings,
            "steps",
            getInteractionListDefaults<M2ConditioningStep>(
                tool.interactionType,
                "steps"
            )
        );


        function updateStep(
            index: number,
            patch: Partial<M2ConditioningStep>
        )
        {
            updateJsonSetting(
                "steps",
                steps.map((step, stepIndex) =>
                    stepIndex === index
                        ? { ...step, ...patch }
                        : step
                )
            );
        }


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Edit judul dan isi penjelasan setiap kartu.
                    Ilustrasi kartu dan urutan jawaban benar
                    tetap dipertahankan.
                </p>


                {steps.map((step, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={step.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>
                                Tahapan {index + 1}
                            </strong>
                        </div>


                        <TextField
                            label="Judul Kartu"
                            value={step.title}
                            onChange={(value) =>
                                updateStep(index, {
                                    title: value,
                                })
                            }
                        />


                        <TextField
                            label="Isi Penjelasan"
                            value={step.description}
                            multiline
                            rows={3}
                            onChange={(value) =>
                                updateStep(index, {
                                    description: value,
                                })
                            }
                        />

                    </div>
                ))}


                <TextField
                    label="Feedback Ketika Urutan Benar"
                    value={String(
                        settings.successFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting(
                            "successFeedback",
                            value
                        )
                    }
                />


                <TextField
                    label="Feedback Ketika Urutan Salah"
                    value={String(
                        settings.retryFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting(
                            "retryFeedback",
                            value
                        )
                    }
                />


                <TextField
                    label="Insight Setelah Selesai"
                    value={String(
                        settings.completionFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting(
                            "completionFeedback",
                            value
                        )
                    }
                />

            </div>
        );
    }

    /* =====================================================
    MATERI 02 — CAPTURE TECHNOLOGY EDITOR
    ===================================================== */

    function renderM2CaptureMatching()
    {
        const technologies = parseJsonSetting<M2TechnologyCard>(
            settings,
            "technologies",
            getInteractionListDefaults<M2TechnologyCard>(
                tool.interactionType,
                "technologies"
            )
        );


        const profiles = parseJsonSetting<M2SourceProfile>(
            settings,
            "profiles",
            getInteractionListDefaults<M2SourceProfile>(
                tool.interactionType,
                "profiles"
            )
        );


        function updateTechnology(
            index: number,
            patch: Partial<M2TechnologyCard>
        )
        {
            updateJsonSetting(
                "technologies",
                technologies.map((card, cardIndex) =>
                    cardIndex === index
                        ? { ...card, ...patch }
                        : card
                )
            );
        }


        function updateProfile(
            index: number,
            patch: Partial<M2SourceProfile>
        )
        {
            updateJsonSetting(
                "profiles",
                profiles.map((profile, profileIndex) =>
                    profileIndex === index
                        ? { ...profile, ...patch }
                        : profile
                )
            );
        }


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Edit informasi pada setiap pin sumber emisi
                    dan nama kartu teknologi. Gambar, koordinat,
                    serta hubungan pencocokan tetap dipertahankan.
                </p>


                <h5>Informasi Pin Sumber Emisi</h5>


                {profiles.map((profile, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={profile.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>
                                Pin Sumber Emisi {index + 1}
                            </strong>
                        </div>


                        <TextField
                            label="Judul Popup"
                            value={profile.title}
                            onChange={(value) =>
                                updateProfile(index, {
                                    title: value,
                                })
                            }
                        />


                        <TextField
                            label="Isi Popup"
                            value={profile.description}
                            multiline
                            rows={4}
                            onChange={(value) =>
                                updateProfile(index, {
                                    description: value,
                                })
                            }
                        />


                        <label className="admin-interaction-field">

                            <span>
                                Teknologi yang Sesuai
                            </span>

                            <select
                                value={profile.acceptedCard}
                                onChange={(event) =>
                                    updateProfile(index, {
                                        acceptedCard: event.target.value,
                                    })
                                }
                            >

                                {technologies.map((card) => (
                                    <option
                                        key={card.id}
                                        value={card.id}
                                    >
                                        {card.title}
                                    </option>
                                ))}

                            </select>

                        </label>

                    </div>
                ))}


                <h5>Kartu Teknologi</h5>


                {technologies.map((card, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={card.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>
                                Kartu Teknologi {index + 1}
                            </strong>
                        </div>


                        <TextField
                            label="Nama Teknologi"
                            value={card.title}
                            onChange={(value) =>
                                updateTechnology(index, {
                                    title: value,
                                })
                            }
                        />


                        <TextField
                            label="Penjelasan Teknologi"
                            value={card.description}
                            multiline
                            rows={3}
                            onChange={(value) =>
                                updateTechnology(index, {
                                    description: value,
                                })
                            }
                        />

                    </div>
                ))}


                <TextField
                    label="Feedback Pencocokan Benar"
                    value={String(
                        settings.successFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting(
                            "successFeedback",
                            value
                        )
                    }
                />


                <TextField
                    label="Feedback Pencocokan Salah"
                    value={String(
                        settings.retryFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting(
                            "retryFeedback",
                            value
                        )
                    }
                />


                <TextField
                    label="Insight Setelah Selesai"
                    value={String(
                        settings.completionFeedback ?? ""
                    )}
                    multiline
                    onChange={(value) =>
                        updateSetting(
                            "completionFeedback",
                            value
                        )
                    }
                />

            </div>
        );
    }

    /* =====================================================
    MATERI 03 — DISCOVERY PIN EDITOR
    ===================================================== */

    function renderM3DiscoveryEditor(
        category: string,
        help: string,
        completionFallback: string
    )
    {
        const points = parseJsonSetting<M3DiscoveryPoint>(
            settings,
            "points",
            getInteractionListDefaults<M3DiscoveryPoint>(
                tool.interactionType,
                "points"
            )
        );


        function updatePoint(
            index: number,
            patch: Partial<M3DiscoveryPoint>
        )
        {
            updateJsonSetting(
                "points",
                points.map((point, pointIndex) =>
                    pointIndex === index
                        ? { ...point, ...patch }
                        : point
                )
            );
        }


        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    {help}
                </p>


                {points.map((point, index) => (
                    <div
                        className="admin-interaction-item-card"
                        key={point.id}
                    >

                        <div className="admin-interaction-item-heading">
                            <strong>
                                {category} {index + 1}
                            </strong>

                            <span>
                                {point.id}
                            </span>
                        </div>


                        <TextField
                            label="Judul Popup"
                            value={point.title}
                            onChange={(value) =>
                                updatePoint(index, {
                                    title: value,
                                })
                            }
                        />


                        <TextField
                            label="Isi Informasi"
                            value={point.description}
                            multiline
                            rows={4}
                            onChange={(value) =>
                                updatePoint(index, {
                                    description: value,
                                })
                            }
                        />


                        <div className="admin-interaction-grid">

                            <NumberField
                                label="Posisi Horizontal (X %)"
                                value={point.x}
                                min={0}
                                max={100}
                                onChange={(value) =>
                                    updatePoint(index, {
                                        x: Math.max(0, Math.min(100, value)),
                                    })
                                }
                            />


                            <NumberField
                                label="Posisi Vertikal (Y %)"
                                value={point.y}
                                min={0}
                                max={100}
                                onChange={(value) =>
                                    updatePoint(index, {
                                        y: Math.max(0, Math.min(100, value)),
                                    })
                                }
                            />

                        </div>


                        <label className="admin-interaction-field">

                            <span>
                                Posisi Popup
                            </span>

                            <select
                                value={point.placement}
                                onChange={(event) =>
                                    updatePoint(index, {
                                        placement:
                                            event.target.value as M2Placement,
                                    })
                                }
                            >
                                <option value="right">
                                    Kanan
                                </option>

                                <option value="left">
                                    Kiri
                                </option>

                                <option value="top">
                                    Atas
                                </option>

                                <option value="bottom">
                                    Bawah
                                </option>

                            </select>

                        </label>

                        <label className="admin-interaction-field">
                            <span>
                                Posisi Popup
                            </span>

                            <select
                                value={point.placement}
                                onChange={(event) =>
                                    updatePoint(index, {
                                        placement: event.target.value as M3Placement,
                                    })
                                }
                            >
                                <option value="right">Kanan</option>
                                <option value="left">Kiri</option>
                                <option value="top">Atas</option>
                                <option value="bottom">Bawah</option>
                            </select>
                        </label>
                    </div>
                ))}


                <TextField
                    label="Insight Setelah Semua Pin Dibuka"
                    value={String(
                        settings.completionFeedback
                            ?? completionFallback
                    )}
                    multiline
                    rows={3}
                    onChange={(value) =>
                        updateSetting(
                            "completionFeedback",
                            value
                        )
                    }
                />

            </div>
        );
    }


    function renderM3Feedstock()
    {
        return renderM3DiscoveryEditor(
            "Jalur Pemanfaatan CO₂",
            "Atur informasi pada tiga jalur pemanfaatan CO₂. Judul, penjelasan, koordinat X/Y, serta posisi popup dapat diubah tanpa mengedit artwork.",
            "CO₂ dapat dimanfaatkan sebagai bahan baku dalam proses industri tertentu."
        );
    }


    function renderM3CarbonFate()
    {
        return renderM3DiscoveryEditor(
            "Contoh Perjalanan Karbon",
            "Atur informasi setiap produk. Jelaskan bagaimana karbon dapat bertahan dalam produk atau berpotensi dilepaskan kembali.",
            "Pemanfaatan CO₂ perlu dinilai dari proses dan nasib karbon setelah produk digunakan."
        );
    }


    function renderM3Mineralization()
    {
        return renderM3DiscoveryEditor(
            "Tahapan Mineralisasi",
            "Atur informasi tiga tahapan pada ilustrasi mineralisasi. Koordinat pin dapat disesuaikan dengan posisi fasilitas pada background.",
            "Mineralisasi dapat mengubah CO₂ menjadi bentuk karbonat yang lebih stabil."
        );
    }


    /* =====================================================
    MATERI 03 — SCENARIO COMPARISON EDITOR
    ===================================================== */

    function renderM3ScenarioComparison()
    {
        return (
            <div className="admin-interaction-item-list">

                <p className="admin-interaction-help">
                    Dua pilihan kartu dan gambar SK_1/SK_2
                    menggunakan artwork yang sudah disediakan.
                    Admin dapat mengatur petunjuk pilihan,
                    petunjuk kembali, dan insight.
                </p>


                <div className="admin-interaction-item-card">

                    <strong>
                        Petunjuk Pilihan Skenario
                    </strong>


                    <TextField
                        label="Instruksi ketika dua kartu ditampilkan"
                        value={String(
                            settings.selectionInstruction
                            ?? "Pilih salah satu kartu skenario yang melayang."
                        )}
                        multiline
                        onChange={(value) =>
                            updateSetting(
                                "selectionInstruction",
                                value
                            )
                        }
                    />


                    <TextField
                        label="Instruksi ketika detail dibuka"
                        value={String(
                            settings.returnInstruction
                            ?? "Tekan tombol × untuk kembali ke pilihan skenario."
                        )}
                        multiline
                        onChange={(value) =>
                            updateSetting(
                                "returnInstruction",
                                value
                            )
                        }
                    />

                </div>


                <TextField
                    label="Insight Perbandingan"
                    value={String(
                        settings.completionFeedback
                        ?? "Pemanfaatan CO₂ harus dinilai dari manfaat dan dampak emisinya secara keseluruhan."
                    )}
                    multiline
                    rows={4}
                    onChange={(value) =>
                        updateSetting(
                            "completionFeedback",
                            value
                        )
                    }
                />

            </div>
        );
    }

    function renderCustomMaterialInteraction()
    {
        return (
            <div className="admin-interaction-help">
                <p>
                    Interaction ini menggunakan ilustrasi,
                    pin-point, kartu, dan alur interaksi
                    khusus yang sudah ditentukan oleh
                    komponen materi.
                </p>

                <p>
                    Judul dan instruksi siswa dapat
                    disesuaikan melalui field di atas.
                </p>
            </div>
        );
    }

    /* =====================================================
       EDITOR REGISTRY
    ===================================================== */

    function renderSettings()
    {
        const editorRegistry: Record<
            InteractionKind,
            () => ReactElement
        > = {
            "click-explore": renderClickExplore,
            "image-hotspot": renderImageHotspot,
            "slider-simulation": renderSliderSimulation,
            "drag-and-drop": renderDragDrop,
            "sequence-builder": renderSequence,
            "multiple-choice": renderChoiceOptions,
            "decision-path": renderDecisionPath,
            "scenario-compare": renderScenarioCompare,
            "quiz-feedback": renderChoiceOptions,
            "process-animation": renderProcessAnimation,

            // MATERI 01
            "co2-bubble-discover": renderCo2BubbleDiscover,
            "greenhouse-effect-slider": renderGreenhouseSlider,
            "ccs-process-diagram": renderCcsProcessDiagram,

            // MATERI 02 — INDEPENDENT EDITORS
            "m2-emission-source": renderM2EmissionSource,
            "m2-co2-capture": renderM2CaptureDrag,
            "m2-co2-conditioning": renderM2Conditioning,
            "m2-capture-matching": renderM2CaptureMatching,
            
            // MATERI 03 — INDEPENDENT EDITORS
            "m3-co2-feedstock": renderM3Feedstock,
            "m3-carbon-fate": renderM3CarbonFate,
            "m3-mineralization": renderM3Mineralization,
            "m3-utilization-impact": renderM3ScenarioComparison,
};

        return editorRegistry[tool.interactionType]();
    }


    return (
        <section className="admin-interaction-editor">

            <header className="admin-interaction-editor-heading">
                <span>INTERACTION CONFIGURATION</span>
                <h4>{definition.label}</h4>
                <p>{definition.description}</p>
            </header>


            <label className="admin-interaction-field">
                <span>Jenis Interaction</span>

                <select
                    value={tool.interactionType}
                    onChange={(event) =>
                        changeType(
                            event.target.value as InteractionKind
                        )
                    }
                >
                    {Object.values(INTERACTION_REGISTRY).map((item) => (
                        <option
                            key={item.type}
                            value={item.type}
                        >
                            {item.label}
                        </option>
                    ))}
                </select>
            </label>


            <TextField
                label="Judul Aktivitas"
                value={tool.title}
                placeholder="Judul aktivitas..."
                onChange={(value) =>
                    onChange({ title: value })
                }
            />


            <TextField
                label="Instruksi untuk Siswa"
                value={tool.instructions}
                multiline
                rows={3}
                placeholder="Jelaskan apa yang harus dilakukan siswa..."
                onChange={(value) =>
                    onChange({ instructions: value })
                }
            />


            <div className="admin-interaction-settings">

                <div className="admin-interaction-settings-heading">

                    <span className="admin-interaction-settings-title">
                        Pengaturan Khusus · {definition.label}
                    </span>

                    <p>
                        Konfigurasi ini menentukan objek, pilihan,
                        feedback, dan perilaku aktivitas di Learning Space.
                    </p>

                </div>

                {renderSettings()}

            </div>

        </section>
    );
}
