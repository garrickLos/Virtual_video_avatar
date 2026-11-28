export function Fold_OpenClosed(el_id: string) {
    const button_el = document.getElementById(el_id);

    button_el?.classList.toggle("closed");
}