const matchesSearch = (text: string, search?: string) => !search || text.toLowerCase().includes(search.toLowerCase());

export default matchesSearch;
