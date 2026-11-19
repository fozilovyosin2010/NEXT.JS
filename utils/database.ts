// promise + event

const storageObj = { name: "social_app", version: 3 };

export async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(storageObj.name, storageObj.version);

    request.onsuccess = () => {
      console.log("Connected");

      resolve(request.result);
    };

    request.onerror = () => {
      console.error("Error");

      reject(request.error);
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
