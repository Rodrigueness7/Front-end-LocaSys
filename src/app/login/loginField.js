import Icon from "@/components/icon"

// Campo com ícone. children é o botão dentro do campo, à direita
export default function LoginField({ label, icon, name, onChange, children, ...props }) {
    return (
        <div>
            <label htmlFor={name} className="block mb-[7px] text-sm font-semibold text-slate-700">{label}</label>
            <div className="relative">
                <Icon name={icon} className="absolute left-3.5 top-[15px] w-5 h-5 text-slate-500"></Icon>
                <input id={name} name={name} required={true} onChange={(e) => onChange(e.target.value)} className="w-full h-[50px] pl-11 pr-12 bg-white border border-slate-300 rounded-[10px] text-base text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600" {...props}></input>
                {children}
            </div>
        </div>
    )
}
