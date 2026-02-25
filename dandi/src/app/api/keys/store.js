let keys = [
  {
    id: "1",
    name: "Production key",
    value: "sk_live_****************abcd",
  },
  {
    id: "2",
    name: "Sandbox key",
    value: "sk_test_****************1234",
  },
];

export function listKeys() {
  return keys;
}

export function createKey({ name, value }) {
  const key = {
    id: String(Date.now()),
    name,
    value,
  };
  keys = [...keys, key];
  return key;
}

export function updateKey(id, { name, value }) {
  const targetId = String(id);
  let updated = null;
  keys = keys.map((key) => {
    if (String(key.id) === targetId) {
      updated = { ...key, name, value };
      return updated;
    }
    return key;
  });
  return updated;
}

export function deleteKey(id) {
  const targetId = String(id);
  const before = keys.length;
  keys = keys.filter((key) => String(key.id) !== targetId);
  return keys.length < before;
}

