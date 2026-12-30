const STEP = 24;
const PEEK = 9;

export function openAt(slot: number, people: number) {
    const last = Math.max(people, 1) - 1;
    return 6 + Math.min(slot, last) * STEP + Math.max(slot - last, 0) * PEEK;
}
