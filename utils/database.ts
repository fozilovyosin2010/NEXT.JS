// promise + event

// const storageObj = { name: "social_app", version: 3 };
interface IusersObj {
  id: string;
  name: string;
  age: number;
  job: string | null;
}
interface IpostsObj {
  id: string;
  content: string;
  authorId: string;
}

const usersObj: IusersObj = {
  id: "12",
  name: "Karlos",
  age: 20,
  job: "teacher",
};

const postsObj: IpostsObj = {
  id: "13qwe#fwe",
  content: "Hello world!",
  authorId: "12",
};

export function openDB(storageObj: {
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
      const db = request.result;

      // this closes all old connections (If 3 tabs have version 3(old version) connections open, both receive the event).
      // The event is not exclusively sent to the tab that blocks the upgrade.
      db.onversionchange = () => {
        console.log("the connection is closed!");

        db.close();
      };

      console.log("Connected");
      resolve(db);
    };

    // runs only at the first DB connection and v- upgrade
    request.onupgradeneeded = (event) => {
      const db = request.result;

      const oldVersion = event.oldVersion;

      if (oldVersion < 1) {
        db.createObjectStore("users", {
          keyPath: "id",
        });
      }
      if (oldVersion < 2) {
        db.createObjectStore("posts", {
          keyPath: "id",
        });
      }
      if (oldVersion < 3) {
        db.createObjectStore("messages", {
          keyPath: "id",
        });
      }
    };

    request.onerror = () => {
      console.error("Error");

      reject(request.error);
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
