import { Save, RotateCcw, Pencil, XCircle } from "lucide-react";

export default function WaiterAction({
  isEditing,
  handleSaveChanges,
  isSaving,
  hasChanges,
  draftItems,
  handleDiscardEditing,
  handleStartEditing,
  isCancelling,
  openCancelModal,
  error,
}) {
  return (
    <div className="mt-5 space-y-2 border-t border-stone-100 pt-4">
      {isEditing ? (
        <>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSaveChanges}
              disabled={isSaving || !hasChanges || draftItems.length === 0}
              className="
                      flex flex-1 items-center justify-center gap-2
                      rounded-xl bg-[#EA580C] px-4 py-3
                      text-sm font-semibold text-white
                      transition-colors hover:bg-orange-700
                      disabled:cursor-not-allowed disabled:opacity-50
                    "
            >
              <Save size={16} />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={handleDiscardEditing}
              disabled={isSaving}
              className="
                      flex items-center justify-center gap-2
                      rounded-xl border border-stone-200
                      bg-white px-4 py-3
                      text-sm font-semibold text-stone-600
                      transition-colors hover:bg-stone-50
                      disabled:cursor-not-allowed disabled:opacity-50
                    "
            >
              <RotateCcw size={16} />
              Discard
            </button>
          </div>
        </>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleStartEditing}
            disabled={isCancelling}
            className="
      flex flex-1 items-center justify-center gap-2
      rounded-xl border border-orange-200
      bg-orange-50 px-3 py-3
      text-sm font-semibold text-orange-700
      transition-all duration-200
      hover:border-orange-300 hover:bg-orange-100
      disabled:cursor-not-allowed disabled:opacity-60
    "
          >
            <Pencil size={17} />
            Edit Order
          </button>

          <button
            type="button"
            onClick={openCancelModal}
            disabled={isCancelling}
            className="
      flex flex-1 items-center justify-center gap-2
      rounded-xl border border-red-200/80
      bg-gradient-to-r from-red-50 to-rose-50
      px-3 py-3 text-sm font-semibold text-red-600
      shadow-sm transition-all duration-200
      hover:border-red-300 hover:from-red-100 hover:to-rose-100
      disabled:cursor-not-allowed disabled:opacity-60
    "
          >
            <XCircle size={17} />
            Cancel Order
          </button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-2 text-center text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
