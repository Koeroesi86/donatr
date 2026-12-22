import {useMemo, useRef} from "react";
import debounce from "lodash.debounce";

/**
 * Holds the edits of every field, so that one does not undo the other,
 * and saves them once the edits pause.
 */
const useDraft = <T>(initialState: T, update: (draft: T) => Promise<unknown>, onChange: () => unknown) => {
  const draft = useRef(initialState);
  const save = useMemo(() => debounce((value: T) => {
    update(value).then(() => onChange()).catch(console.error);
  }, 2000), [update, onChange]);
  const edit = (changes: Partial<T>) => {
    draft.current = { ...draft.current, ...changes };
    save(draft.current);
  };
  // saves right away, with the edits that are still waiting
  const commit = (changes: Partial<T>) => {
    draft.current = { ...draft.current, ...changes };

    return update(draft.current);
  };

  return { edit, commit };
};

export default useDraft;
