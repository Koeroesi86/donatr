import type {NeedResource} from "../types";

const urgencyDuration = 30 * 24 * 60 * 60 * 1000;

export const nextUrgencyEnd = () => Date.now() + urgencyDuration;

/** The mark is kept after it ran out, so it is checked when the need is shown */
export const isUrgent = ({ urgentUntil = 0 }: Pick<NeedResource, 'urgentUntil'>) => urgentUntil > Date.now();
