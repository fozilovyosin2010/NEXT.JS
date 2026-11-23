// promise + event

// const storageObj = { name: "social_app", version: 3 };

export async function openDB(storageObj: {
  name: string;
  version: number;
}): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is unavailible"));
      return;
    }

    const request = indexedDB.open(storageObj.name, storageObj.version);

    request.onsuccess = () => {
      let db = request.result;

      // this closes the old connection. If both tabs have version 3 connections open, both receive the event.
      // The event is not exclusively sent to the tab that blocks the upgrade.

      db.onversionchange = () => {
        console.log("the connection is closed!");

        db.close();
      };

      console.log("Connected");
      resolve(db);
    };

    request.onerror = () => {
      console.error("Error");

      reject(request.error);
    };

    // runs only at the first DB connection and v- upgrade
    request.onupgradeneeded = () => {
      // smth
    };

    request.onblocked = () => {
      console.log("the upgrade is blocked by another connections");
    };
  });
}

// event based

// export function openDB(
//   onSuccess: (db: IDBDatabase) => void,
//   onError: (errMessage: DOMException | null) => void,
// ) {
//   if (typeof window === "undefined" || !("indexedDB" in window)) {
//     onError(null);
//     return;
//   }

//   const request = indexedDB.open(storageObj.name, storageObj.version);

//   request.onsuccess = () => {
//     // const result = (event.target as IDBRequest).result; //or like this
//     const result = request.result;

//     console.log("Connected");
//     onSuccess(result);
//   };

//   request.onerror = () => {
//     // const result = (event.target as IDBRequest).error; //or like this
//     const errorMessage = request.error;

//     console.log("Error");
//     onError(errorMessage);
//   };
// }
