import {useMemo, useRef} from "react";
import debounce from "lodash.debounce";

/**
 * Holds the edits of every field, so that one does not undo the other,
 * and saves them once the edits pause.
 */
const useDraft = <T>(initialState: T, update: (draft: T) => Promise<unknown>, onChange: () => unknown) => {
  const draft = useRef(initialState);
  const save = useMemo(() => debounce(() => {
    update(draft.current).then(() => onChange()).catch(console.error);
  }, 2000), [update, onChange]);
  const edit = (changes: Partial<T>) => {
    draft.current = { ...draft.current, ...changes };
    save();
  };

  return { draft, edit };
};

export default useDraft;
