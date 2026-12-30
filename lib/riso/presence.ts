import {
    TLINSTANCE_ID,
    UserRecordType,
    getDefaultUserPresence,
    type TLStore,
    type TLUser,
} from "tldraw";
import { peopleOn } from "./people";
import { roomTheme } from "./themes";

const NO_INK = "#1d1d1d";

export function inkedPresence(store: TLStore, user: TLUser) {
    const instance = store.get(TLINSTANCE_ID);
    const page = instance && store.get(instance.currentPageId);
    const slot = page ? peopleOn(page).indexOf(UserRecordType.parseId(user.id)) : -1;
    return getDefaultUserPresence(store, {
        ...user,
        color: roomTheme(store).inks[slot] ?? NO_INK,
    });
}
