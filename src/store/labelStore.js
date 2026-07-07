// src/store/labelStore.js

import { create } from "zustand";
import { reindexLabels } from "../services/labelProcessor";

const useLabelStore = create((set, get) => ({
    labels: [],

    addLabels: (newLabels) =>
        set((state) => ({
            labels: reindexLabels([
                ...state.labels,
                ...newLabels,
            ]),
        })),

    addLabelsToPage: (newLabels, startPage) =>
        set((state) => {
            const labels = [...state.labels];

            let page = startPage;
            let position = 0;

            for (const newLabel of newLabels) {
                while (
                    labels.some(
                        (label) =>
                            label.page === page &&
                            label.position === position
                    )
                ) {
                    position++;

                    if (position > 3) {
                        page++;
                        position = 0;
                    }
                }

                labels.push({
                    ...newLabel,
                    page,
                    position,
                });

                position++;

                if (position > 3) {
                    page++;
                    position = 0;
                }
            }

            return { labels };
        }),

    addLabelToSlot: (newLabel, page, position) =>
        set((state) => {
            const filtered = state.labels.filter(
                (label) =>
                    !(
                        label.page === page &&
                        label.position === position
                    )
            );

            const labelForSlot = {
                ...newLabel,
                page,
                position,
            };

            const updated = [...filtered, labelForSlot].sort(
                (a, b) =>
                    a.page * 4 +
                    a.position -
                    (b.page * 4 + b.position)
            );

            return {
                labels: updated,
            };
        }),

    moveLabelToSlot: (id, page, position) =>
        set((state) => {
            const labels = state.labels.map((label) =>
                label.id === id
                    ? {
                        ...label,
                        page,
                        position,
                    }
                    : label
            );

            return { labels };
        }),

    setLabels: (labels) =>
        set(() => ({
            labels: reindexLabels(labels),
        })),

    removeLabel: (id) =>
        set((state) => ({
            labels: reindexLabels(
                state.labels.filter(
                    (label) => label.id !== id
                )
            ),
        })),

    rotateLabel: (id) =>
        set((state) => ({
            labels: state.labels.map((label) =>
                label.id === id
                    ? {
                        ...label,
                        rotation:
                            (label.rotation + 90) % 360,
                    }
                    : label
            ),
        })),

    clearLabels: () =>
        set(() => ({
            labels: [],
        })),

    swapLabels: (idA, idB) =>
        set((state) => {
            const labels = [...state.labels];

            const indexA = labels.findIndex(
                (label) => label.id === idA
            );

            const indexB = labels.findIndex(
                (label) => label.id === idB
            );

            if (indexA === -1 || indexB === -1) {
                return { labels };
            }

            const slotA = {
                page: labels[indexA].page,
                position: labels[indexA].position,
            };

            const slotB = {
                page: labels[indexB].page,
                position: labels[indexB].position,
            };

            labels[indexA] = {
                ...labels[indexA],
                page: slotB.page,
                position: slotB.position,
            };

            labels[indexB] = {
                ...labels[indexB],
                page: slotA.page,
                position: slotA.position,
            };

            return {
                labels,
            };
        }),

    getLabelById: (id) =>
        get().labels.find((label) => label.id === id),
}));

export default useLabelStore;