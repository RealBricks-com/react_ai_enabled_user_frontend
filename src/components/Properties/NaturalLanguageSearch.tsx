// components/Properties/NaturalLanguageSearch.tsx
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface NaturalLanguageSearchProps {
  onEnquireClick: (projectId: number) => void;
  onSearch: (query: string) => void;
}

const NaturalLanguageSearch = ({ onSearch }: NaturalLanguageSearchProps) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
      setQuery('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for properties (e.g., '2 bedroom apartment in downtown')"
        className="flex-1"
      />
      <Button type="submit">Search</Button>
    </form>
  );
};

export default NaturalLanguageSearch;