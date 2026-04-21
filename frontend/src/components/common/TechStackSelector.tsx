import { useState } from 'react'
import { TECH_STACK_LIST } from '../../types'

interface TechStackSelectorProps {
  value: string[]
  onChange: (stacks: string[]) => void
}

export default function TechStackSelector({ value, onChange }: TechStackSelectorProps) {
  const [custom, setCustom] = useState('')

  const toggle = (name: string) => {
    if (value.includes(name)) {
      onChange(value.filter(s => s !== name))
    } else {
      onChange([...value, name])
    }
  }

  const addCustom = () => {
    const trimmed = custom.trim()
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed])
    }
    setCustom('')
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {TECH_STACK_LIST.map(tech => (
          <button
            key={tech}
            type="button"
            onClick={() => toggle(tech)}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              value.includes(tech)
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400'
            }`}
          >
            {tech}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={custom}
          onChange={e => setCustom(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustom() } }}
          placeholder="직접 입력 후 Enter"
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
        <button type="button" onClick={addCustom} className="px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">
          추가
        </button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {value.map(s => (
            <span key={s} className="flex items-center gap-1 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">
              {s}
              <button type="button" onClick={() => toggle(s)} className="hover:text-red-500 font-bold">×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
