'use client';

import { useState } from 'react';

interface SearchFilterProps {
    eventTypes: string[];
    onSearch: (query: string) => void;
    onFilterType: (type: string) => void;
    onSort: (sort: string) => void;
    currentType: string;
    currentSort: string;
}

export function SearchFilter({
    eventTypes,
    onSearch,
    onFilterType,
    onSort,
    currentType,
    currentSort
}: SearchFilterProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch(searchQuery);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchQuery(value);
        // Debounced search as user types
        if (value.length >= 2 || value.length === 0) {
            onSearch(value);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="relative">
                <div className="flex gap-3">
                    <div className="flex-1 relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                            🔍
                        </span>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={handleSearchChange}
                            placeholder="Search events, tags, locations..."
                            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className={`
              px-4 py-3 rounded-xl border-2 transition-all flex items-center gap-2
              ${isExpanded
                                ? 'bg-indigo-500 border-indigo-500 text-white'
                                : 'border-gray-200 text-gray-700 hover:border-gray-300'}
            `}
                    >
                        <span>⚙️</span>
                        <span className="hidden sm:inline">Filters</span>
                    </button>
                </div>
            </form>

            {/* Expanded Filters */}
            {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-100 animate-fade-in">
                    <div className="grid md:grid-cols-2 gap-4">
                        {/* Event Type Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Event Type
                            </label>
                            <select
                                value={currentType}
                                onChange={(e) => onFilterType(e.target.value)}
                                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                            >
                                <option value="">All Types</option>
                                {eventTypes.map(type => (
                                    <option key={type} value={type}>
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Sort Options */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Sort By
                            </label>
                            <select
                                value={currentSort}
                                onChange={(e) => onSort(e.target.value)}
                                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                            >
                                <option value="date">📅 Date (Upcoming First)</option>
                                <option value="recent">🆕 Recently Added</option>
                                <option value="title">🔤 Title (A-Z)</option>
                            </select>
                        </div>
                    </div>

                    {/* Quick Filters */}
                    <div className="mt-4 flex flex-wrap gap-2">
                        <span className="text-sm text-gray-500 mr-2">Quick:</span>
                        <button
                            onClick={() => onFilterType('hackathon')}
                            className={`px-3 py-1.5 text-sm rounded-full transition-all ${currentType === 'hackathon'
                                    ? 'bg-indigo-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            💻 Hackathons
                        </button>
                        <button
                            onClick={() => onFilterType('workshop')}
                            className={`px-3 py-1.5 text-sm rounded-full transition-all ${currentType === 'workshop'
                                    ? 'bg-indigo-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            🔧 Workshops
                        </button>
                        <button
                            onClick={() => onFilterType('fest')}
                            className={`px-3 py-1.5 text-sm rounded-full transition-all ${currentType === 'fest'
                                    ? 'bg-indigo-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            🎉 Fests
                        </button>
                        {currentType && (
                            <button
                                onClick={() => onFilterType('')}
                                className="px-3 py-1.5 text-sm rounded-full bg-red-100 text-red-700 hover:bg-red-200"
                            >
                                ✕ Clear
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Active Filters Display */}
            {(searchQuery || currentType) && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-sm text-gray-500">Active:</span>
                    {searchQuery && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm">
                            🔍 &quot;{searchQuery}&quot;
                            <button
                                onClick={() => { setSearchQuery(''); onSearch(''); }}
                                className="ml-1 hover:text-indigo-900"
                            >
                                ×
                            </button>
                        </span>
                    )}
                    {currentType && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm capitalize">
                            📁 {currentType}
                            <button
                                onClick={() => onFilterType('')}
                                className="ml-1 hover:text-purple-900"
                            >
                                ×
                            </button>
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
