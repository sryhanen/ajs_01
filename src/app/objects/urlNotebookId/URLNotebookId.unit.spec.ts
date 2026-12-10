/*
 * Teragrep User Interface (ajs_01)
 * Copyright (C) 2019-2026 Suomen Kanuuna Oy
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 *
 * Additional permission under GNU Affero General Public License version 3
 * section 7
 *
 * If you modify this Program, or any covered work, by linking or combining it
 * with other code, such other code is not for that reason alone subject to any
 * of the requirements of the GNU Affero GPL version 3 as long as this Program
 * is the same Program as licensed from Suomen Kanuuna Oy without any additional
 * modifications.
 *
 * Supplemented terms under GNU Affero General Public License version 3
 * section 7
 *
 * Origin of the software must be attributed to Suomen Kanuuna Oy. Any modified
 * versions must be marked as "Modified version of" The Program.
 *
 * Names of the licensors and authors may not be used for publicity purposes.
 *
 * No rights are granted for use of trade names, trademarks, or service marks
 * which are in The Program if any.
 *
 * Licensee must indemnify licensors and authors for any liability that these
 * contractual assumptions impose on licensors and authors.
 *
 * To the extent this program is licensed as part of the Commercial versions of
 * Teragrep, the applicable Commercial License may apply to this file if you as
 * a licensee so wish it.
 */
import {URLNotebookIdImpl} from './URLNotebookIdImpl';

describe('UrlNotebookId unit test', () => {
  it('Returns the notebook ID when hash matches #/notebook/:id', () => {
    const urlNotebookId = new URLNotebookIdImpl();
    window.location.hash = '#/notebook/dvhputcnnz';
    expect(urlNotebookId.notebookId()).toBe('dvhputcnnz');
  });

  it('Stops before query parameters', () => {
    const urlNotebookId = new URLNotebookIdImpl();
    window.location.hash = '#/notebook/dvhputcnnz?view=edit';
    expect(urlNotebookId.notebookId()).toBe('dvhputcnnz');
  });

  it('Stops before hash fragments', () => {
    const urlNotebookId = new URLNotebookIdImpl();
    window.location.hash = '#/notebook/dvhputcnnz#section-1';
    expect(urlNotebookId.notebookId()).toBe('dvhputcnnz');
  });

  it('Stops before child paths', () => {
    const urlNotebookId = new URLNotebookIdImpl();
    window.location.hash = '#/notebook/dvhputcnnz/pages';
    expect(urlNotebookId.notebookId()).toBe('dvhputcnnz');
  });

  it('Decodes percent-encoded characters in the notebook ID', () => {
    const urlNotebookId = new URLNotebookIdImpl();
    window.location.hash = '#/notebook/proj%201%2Falpha';
    expect(urlNotebookId.notebookId()).toBe('proj 1/alpha');
  });

  it('Returns an empty string when hash does not match', () => {
    const urlNotebookId = new URLNotebookIdImpl();
    window.location.hash = '#/settings';
    expect(urlNotebookId.notebookId()).toBe('');
  });

  it('Returns an empty string when hash is empty', () => {
    const urlNotebookId = new URLNotebookIdImpl();
    window.location.hash = '';
    expect(urlNotebookId.notebookId()).toBe('');
  });

  it('Throws URIError on malformed percent-encoding', () => {
    const urlNotebookId = new URLNotebookIdImpl();
    window.location.hash = '#/notebook/bad%E0%A4%A';
    expect(() => urlNotebookId.notebookId()).toThrow(URIError);
  });
});
