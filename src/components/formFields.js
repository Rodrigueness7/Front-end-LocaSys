const box = 'w-full h-11 px-3 bg-white border border-slate-300 rounded-[10px] text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-600'

function Field({ label, required, hint, className = '', children }) {
    return (
        <label className={`block min-w-0 ${className}`}>
            <span className="block mb-1.5 text-sm font-semibold text-slate-700">{label}{required && <span className="text-red-700"> *</span>}</span>
            {children}
            {hint && (<span className="block mt-1 text-[13px] text-slate-600">{hint}</span>)}
        </label>
    )
}

// onlyDigits tira tudo o que não for número, inclusive ao colar
export function TextField({ label, required = false, hint, className, onlyDigits = false, onChange, type = 'text', ...props }) {
    return (
        <Field label={label} required={required} hint={hint} className={className}>
            <input type={type} required={required} inputMode={onlyDigits ? 'numeric' : undefined} autoComplete={type === 'password' ? 'new-password' : 'off'} onChange={(e) => onChange(onlyDigits ? e.target.value.replace(/\D/g, '') : e.target.value)} className={box} {...props}></input>
        </Field>
    )
}

// options: { id, name }. O valor é sempre o id, ou null quando nada foi escolhido
export function SelectField({ label, required = false, hint, className, options, value, onChange, ...props }) {
    return (
        <Field label={label} required={required} hint={hint} className={className}>
            <select required={required} value={value ?? ''} onChange={(e) => onChange(options.find(item => String(item.id) === e.target.value)?.id ?? null)} className={box} {...props}>
                <option value="">Selecione</option>
                {options.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
        </Field>
    )
}

// Poucas opções, todas à vista
export function ChoiceField({ label, name, options, value, onChange, disabled }) {
    return (
        <fieldset disabled={disabled}>
            <legend className="mb-1.5 text-sm font-semibold text-slate-700">{label}</legend>
            <div className="flex flex-wrap gap-2">
                {options.map(option => (
                    <label key={option.id} className={`flex-1 min-w-24 h-11 px-3 flex items-center justify-center rounded-[10px] border text-[15px] font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-500 ${option.id === value ? 'bg-indigo-50 border-indigo-600 text-indigo-800 shadow-[inset_0_0_0_1px_#4f46e5]' : 'bg-white border-slate-300 text-slate-700'} ${disabled ? 'opacity-60' : 'cursor-pointer hover:border-indigo-500'}`}>
                        <input type="radio" name={name} className="sr-only" checked={option.id === value} onChange={() => onChange(option.id)}></input>
                        {option.name}
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

export function CheckField({ label, checked, onChange, disabled }) {
    return (
        <label className="inline-flex items-center gap-2.5 text-[15px] text-slate-800">
            <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="w-[18px] h-[18px] accent-indigo-600"></input>
            {label}
        </label>
    )
}
