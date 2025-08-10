import { JSX } from 'solid-js'

interface ButtonProps {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'basic' | 'disabled';
    onClick?: () => void;
    class?: string;
    children?: JSX.Element;
    disabled?: boolean;
}

export default function Button(props: ButtonProps) {

    const getVariantClass = () => {
        switch (props.variant) {
            case 'primary':
                return 'bg-primary text-white hover:bg-primary-light';
            case 'secondary':
                return 'bg-secondary text-white hover:bg-secondary-light';
            case 'danger':
                return 'bg-error text-white hover:bg-error-light';
            case 'ghost':
                return 'bg-transparent text-white hover:brightness-75 border border-white';
            case 'basic':
                return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
            case 'disabled':
                return 'bg-gray-300 text-gray-500';
            default:
                return 'bg-gray-200 text-gray-800 hover:bg-gray-300';
        }
    }

    return (
        <button class={`click ${getVariantClass()} px-4 py-2 rounded ${props.class}`} onClick={props.onClick} disabled={props.disabled}>
            {props.children}
        </button>
    );
};
