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
import {render, screen, fireEvent, waitFor} from '@testing-library/angular';
import {TitleView} from './titleView';

describe('TitleView functional test', () => {
  it('Should display title text', async () => {
    const titleText:string = 'some/title/.<h1>.,,++0123""</h1>*text';
    const updateTitleCallback = () => {};
    await render(TitleView, {
      inputs:{
        titleText:titleText,
        updateTitleCallback:updateTitleCallback
      }
    });
    expect(screen.findByText(titleText)).toBeDefined();
  });

  it('Should display Untitled placeholder text for empty title', async () => {
    const titleText:string = '';
    const updateTitleCallback = () => {};
    await render(TitleView, {
      inputs:{
        titleText:titleText,
        updateTitleCallback:updateTitleCallback
      }
    });
    const untitledPlaceHolderText = 'Untitled';
    expect(screen.findByText(untitledPlaceHolderText)).toBeDefined();
  });

  it('Should edit title and evoke callback on save', async () => {
    const titleText = '';
    const updateTitleCallback = vi.fn();
    await render(TitleView, {
      inputs:{
        titleText:titleText,
        updateTitleCallback:updateTitleCallback
      }
    });
    const titleInput = screen.getByRole('textbox');
    const newTitle = 'some new title';
    fireEvent.input(titleInput, {target:{value:newTitle}});
    const saveButton = screen.getByText('Save');
    fireEvent.click(saveButton);
    expect(updateTitleCallback).toHaveBeenCalledExactlyOnceWith(newTitle);
  });

  it('Should set value to edit title input on opening dialog', async () => {
    const titleText = 'some title';
    const updateTitleCallback = vi.fn();
    await render(TitleView, {
      inputs:{
        titleText:titleText,
        updateTitleCallback:updateTitleCallback
      }
    });
    const openDialogButton = screen.getByTitle('Edit title');
    fireEvent.click(openDialogButton);
    const titleInput = screen.getByRole('textbox');
    await waitFor(() => {
      expect(titleInput).toHaveValue(titleText);
    });
  });
});
