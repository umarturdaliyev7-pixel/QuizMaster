/**
 * ConfirmModal — daisyUI "modal" asosidagi tasdiqlash oynasi.
 * Testdan chiqish, savolni o'chirish va boshqa joylarda qayta ishlatiladi.
 *
 * @param {boolean}  open         oyna ochiqmi
 * @param {string}   title        sarlavha
 * @param {string}   message      matn
 * @param {string}   confirmText  tasdiqlash tugmasi matni
 * @param {string}   confirmClass tasdiqlash tugmasi klassi (masalan, "btn-error")
 * @param {Function} onConfirm    tasdiqlanganda
 * @param {Function} onCancel     bekor qilinganda (Esc, fon yoki "Bekor qilish")
 */
import { useEffect, useRef } from "react";
import { t } from "../i18n";

export default function ConfirmModal({
  open,
  title,
  message,
  confirmText = t("Tasdiqlash"),
  cancelText = t("Bekor qilish"),
  confirmClass = "btn-primary",
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  // "open" o'zgarganda native <dialog> ni ochamiz yoki yopamiz
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} className="modal modal-bottom sm:modal-middle" onCancel={(e) => {
        // Esc bosilganda yopishni holat (state) orqali boshqaramiz
        e.preventDefault();
        onCancel();
      }}
    >
      <div className="modal-box rounded-[2rem]">
        <h3 className="text-xl font-black">{title}</h3>
        <p className="py-4 opacity-80">{message}</p>
        <div className="modal-action">
          <button type="button" className="btn btn-ghost rounded-full" onClick={onCancel}>
            {cancelText}
          </button>
          <button type="button" className={`btn rounded-full px-6 ${confirmClass}`} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
      {/* Fonga bosilganda yopish */}
      <div className="modal-backdrop" onClick={onCancel} />
    </dialog>
  );
}
