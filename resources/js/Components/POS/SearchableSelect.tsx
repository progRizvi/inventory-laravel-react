import React, { useState, useRef, useEffect, useCallback, memo } from 'react';

interface Option {
    value: string;
    label: string;
    subLabel?: string;
}

interface SearchableSelectProps {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    className?: string;
    disabled?: boolean;
}

const SearchableSelect = memo(function SearchableSelect({
    options,
    value,
    onChange,
    placeholder = 'Select...',
    searchPlaceholder = 'Search...',
    className = '',
    disabled = false
}: SearchableSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Get selected option label
    const selectedOption = options.find(opt => opt.value === value);
    const displayValue = selectedOption?.label || placeholder;

    // Filter options based on search
    const filteredOptions = search
        ? options.filter(opt =>
            opt.label.toLowerCase().includes(search.toLowerCase()) ||
            opt.subLabel?.toLowerCase().includes(search.toLowerCase())
        )
        : options;

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSearch('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (isOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isOpen]);

    const handleToggle = useCallback(() => {
        if (!disabled) {
            setIsOpen(prev => !prev);
            setSearch('');
        }
    }, [disabled]);

    const handleSelect = useCallback((optionValue: string) => {
        onChange(optionValue);
        setIsOpen(false);
        setSearch('');
    }, [onChange]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsOpen(false);
            setSearch('');
        } else if (e.key === 'Enter' && filteredOptions.length === 1) {
            handleSelect(filteredOptions[0].value);
        }
    }, [filteredOptions, handleSelect]);

    return (
        <div
            ref={containerRef}
            className={`searchable-select position-relative ${className}`}
        >
            <div
                className={`form-control d-flex align-items-center justify-content-between ${disabled ? 'bg-light' : ''}`}
                onClick={handleToggle}
                style={{ cursor: disabled ? 'not-allowed' : 'pointer', minHeight: '38px' }}
            >
                <span className={selectedOption ? '' : 'text-muted'}>
                    {displayValue}
                </span>
                <i className={`bx bx-chevron-${isOpen ? 'up' : 'down'}`}></i>
            </div>

            {isOpen && (
                <div
                    className="position-absolute bg-white border rounded shadow-sm w-100"
                    style={{ top: '100%', left: 0, zIndex: 1050, maxHeight: '300px', overflow: 'hidden' }}
                >
                    <div className="p-2 border-bottom">
                        <input
                            ref={searchInputRef}
                            type="text"
                            className="form-control form-control-sm"
                            placeholder={searchPlaceholder}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={handleKeyDown}
                        />
                    </div>
                    <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                        {/* All/Clear option */}
                        <div
                            className={`px-3 py-2 ${!value ? 'bg-primary text-white' : 'hover-bg-light'}`}
                            onClick={() => handleSelect('')}
                            style={{ cursor: 'pointer' }}
                        >
                            {placeholder}
                        </div>

                        {filteredOptions.length === 0 ? (
                            <div className="px-3 py-2 text-muted text-center">
                                No results found
                            </div>
                        ) : (
                            filteredOptions.map(option => (
                                <div
                                    key={option.value}
                                    className={`px-3 py-2 ${option.value === value ? 'bg-primary text-white' : ''}`}
                                    onClick={() => handleSelect(option.value)}
                                    style={{ cursor: 'pointer' }}
                                    onMouseEnter={(e) => {
                                        if (option.value !== value) {
                                            e.currentTarget.style.backgroundColor = '#f8f9fa';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (option.value !== value) {
                                            e.currentTarget.style.backgroundColor = '';
                                        }
                                    }}
                                >
                                    <div>{option.label}</div>
                                    {option.subLabel && (
                                        <small className={option.value === value ? 'text-white-50' : 'text-muted'}>
                                            {option.subLabel}
                                        </small>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
});

export default SearchableSelect;
