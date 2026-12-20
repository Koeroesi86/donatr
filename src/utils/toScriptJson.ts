/** JSON that is safe inside an inline script: without `<` the data cannot close the script tag. */
const toScriptJson = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c');

export default toScriptJson;
