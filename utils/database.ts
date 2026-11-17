// event based

export function openDB(
  onSuccess: (db: IDBDatabase) => void,
  onError: (errMessage: DOMException | null) => void,
) {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    onError(null);
    return;
  }

  const request = window.indexedDB.open("social_app", 3);

  request.onsuccess = () => {
    // const result = (event.target as IDBRequest).result; //or like this
    const result = request.result;

    console.log("Connected");
    onSuccess(result);
  };

  request.onerror = () => {
    // const result = (event.target as IDBRequest).error; //or like this
    const errorMessage = request.error;

    console.log("Error");
    onError(errorMessage);
  };
}
