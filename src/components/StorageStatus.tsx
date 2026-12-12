import { useZernixUserData } from "../context/ZernixUserDataContext";
import { writeClipboard } from "../zernix/zernixCopyExport";

export function StorageWarning() {
  const { storageError, retrySave } = useZernixUserData();
  if (!storageError) return null;

  return (
    <div className="zernix-storage-warning" role="alert">
      {storageError === "read" ? (
        <span>Не удалось прочитать данные. Автосохранение отключено, чтобы не затереть прежние записи. Скопируйте новые заметки перед перезагрузкой.</span>
      ) : (
        <>
          <span>Изменения остались только в этой вкладке. Проверьте доступ к хранилищу и свободное место.</span>
          <button type="button" onClick={retrySave}>Повторить сохранение</button>
        </>
      )}
    </div>
  );
}

export function NoteStatus({ noteKey }: { noteKey: string }) {
  const { storageError, retrySave, getNoteBody, showToast } = useZernixUserData();
  const body = getNoteBody(noteKey);

  async function copy() {
    const ok = await writeClipboard(body);
    showToast(ok ? "Заметка скопирована" : "Выделите текст заметки и скопируйте его вручную");
  }

  return (
    <div className="zernix-note-status" role="status">
      {storageError ? (
        <>
          <span>Изменения не сохранены</span>
          {storageError === "write" && <button type="button" onClick={retrySave}>Повторить</button>}
          {body.trim() && <button type="button" onClick={copy}>Скопировать текст</button>}
        </>
      ) : (
        <span>{body ? "Сохранено в этом браузере" : "Заметки сохраняются при вводе"}</span>
      )}
    </div>
  );
}
