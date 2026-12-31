if (typeof (Object as { hasOwn?: unknown }).hasOwn !== "function") {
  Object.defineProperty(Object, "hasOwn", {
    value: (obj: object, key: PropertyKey) =>
      Object.prototype.hasOwnProperty.call(obj, key),
    configurable: true,
    writable: true,
  });
}
