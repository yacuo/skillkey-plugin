import { SearchIcon } from '../../../shared/ui/icons'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
}

export function SearchField({ value, onChange }: SearchFieldProps) {
  return (
    <label className="sk-search">
      <SearchIcon className="sk-search__icon" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search repositories / skills…"
        aria-label="Search repositories or skills"
        spellCheck={false}
        autoComplete="off"
      />
    </label>
  )
}
