/**
 * Mock axios for unit tests
 */

const mockGet = jest.fn();
const mockPost = jest.fn();
const mockPut = jest.fn();
const mockDelete = jest.fn();

const create = jest.fn(() => ({
  get: mockGet,
  post: mockPost,
  put: mockPut,
  delete: mockDelete,
  interceptors: {
    request: { use: jest.fn() },
    response: { use: jest.fn() },
  },
}));

export default {
  create,
  get: mockGet,
  post: mockPost,
  put: mockPut,
  delete: mockDelete,
};

export { mockGet, mockPost, mockPut, mockDelete, create };
