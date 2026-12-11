/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

import * as supersetCore from '@apache-superset/core';
import { notification } from 'antd';
import { showToast } from './toast';

// `__esModule` keeps `import * as` pointing at this object, so a test can
// take `toasts` away the way a host without the namespace would.
jest.mock('@apache-superset/core', () => ({
  __esModule: true,
  toasts: {
    addInfoToast: jest.fn(),
    addSuccessToast: jest.fn(),
    addWarningToast: jest.fn(),
    addDangerToast: jest.fn(),
  },
}));
jest.mock('antd', () => ({
  notification: {
    info: jest.fn(),
    success: jest.fn(),
    warning: jest.fn(),
    error: jest.fn(),
  },
}));

const core = supersetCore as unknown as {
  toasts?: Record<string, jest.Mock>;
};
const hostToasts = core.toasts!;

afterEach(() => {
  core.toasts = hostToasts;
  jest.clearAllMocks();
});

test('routes each severity to the host toast of the same kind', () => {
  showToast('info', 'i');
  showToast('success', 's');
  showToast('warning', 'w');
  showToast('error', 'e');
  expect(hostToasts.addInfoToast).toHaveBeenCalledWith('i');
  expect(hostToasts.addSuccessToast).toHaveBeenCalledWith('s');
  expect(hostToasts.addWarningToast).toHaveBeenCalledWith('w');
  expect(hostToasts.addDangerToast).toHaveBeenCalledWith('e');
});

test('passes a duration through to the host in milliseconds', () => {
  showToast('info', 'i', { duration: 3000 });
  expect(hostToasts.addInfoToast).toHaveBeenCalledWith('i', { duration: 3000 });
});

test('falls back to antd notification when the host has no toasts namespace', () => {
  core.toasts = undefined;
  showToast('error', 'boom', { duration: 3000 });
  showToast('info', 'hi');
  expect(notification.error).toHaveBeenCalledWith({ title: 'boom', duration: 3 });
  expect(notification.info).toHaveBeenCalledWith({ title: 'hi', duration: undefined });
  expect(hostToasts.addDangerToast).not.toHaveBeenCalled();
});
