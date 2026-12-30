// The real module needs native code, which Jest doesn't have.
module.exports = { launchImageLibrary: jest.fn(), launchCamera: jest.fn() };
