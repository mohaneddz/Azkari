interface Props {
    number: string;
    setNumber: (term: string) => void;
    class?: string;
    id?: string;
    placeholder?: string;
    readonly?: boolean;
    min?: number;
    step?: number;
    max?: number;
}

export default function NumberInput(props: Props) {
    const step = props.step ?? 1;
    const min = props.min ?? Number.NEGATIVE_INFINITY;

    const toNum = (v: string) => {
        const parsed = parseFloat(v);
        return Number.isFinite(parsed) ? parsed : (Number.isFinite(min) ? Math.max(min, 0) : 0);
    };

    const inc = () => {
        if (props.readonly) return;
        const next = toNum(props.number) + step;
        if (props.max !== undefined && next > props.max) return;
        props.setNumber(String(next));
    };

    const dec = () => {
        if (props.readonly) return;
        const next = Math.max(min, toNum(props.number) - step);
        if (props.min !== undefined && next < props.min) return;
        props.setNumber(String(next));
    };

    return (
        <div class={`flex items-stretch gap-2 ${props.class ?? ''}`}>
            <button
                type="button"
                aria-label="Decrease"
                disabled={props.readonly}
                onClick={dec}
                class="px-3 select-none rounded-md bg-primary-dark/70 text-white border border-primary-dark hover:bg-primary-dark active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
                −
            </button>

            <input
                disabled={props.readonly}
                id={props.id}
                type="number"
                placeholder={props.placeholder || "Duration..."}
                value={props.number}
                onInput={(e) => props.setNumber(e.currentTarget.value)}
                class="appearance-none text-md text-center px-0 py-2 bg-primary-light/40 border border-primary-dark rounded-md text-white placeholder-white/70 focus:outline-none focus:border-primary flex-1 min-w-0"
                min={props.min ?? undefined}
                max={props.max ?? undefined}
                step={step}
            />

            <button
                type="button"
                aria-label="Increase"
                disabled={props.readonly}
                onClick={inc}
                class="px-3 select-none rounded-md bg-primary-dark/70 text-white border border-primary-dark hover:bg-primary-dark active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
                +
            </button>
        </div>
    );
};
