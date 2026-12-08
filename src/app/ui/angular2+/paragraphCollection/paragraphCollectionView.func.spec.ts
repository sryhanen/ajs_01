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
import {render} from '@testing-library/angular';
import {RenderNode} from '../../../objects/rendering/renderNode/renderNode';
import {ParagraphCollectionView} from './paragraphCollectionView';
import {By} from '@angular/platform-browser';
import {
  FakeComponentRegistryProvider
} from '../../../../test/fakes/app/componentRegistry/fakeComponentRegistryProvider';
import {RenderNodeFakeWithId} from '../../../../test/fakes/app/renderNode/renderNodeFakeWithId';
import {FakeComponentWithId} from '../../../../test/fakes/app/fakeComponents/fakeComponentWithId';
import {inputBinding, signal, WritableSignal} from '@angular/core';

describe('ParagraphCollectionView functional test', () => {
  const paragraphId1 = 'paragraphId1';
  const paragraphId2 = 'paragraphId2';
  const paragraphId3 = 'paragraphId3';
  const paragraphId4 = 'paragraphId4';
  const paragraphId5 = 'paragraphId5';

  it('Should render paragraphs', async () => {
    const addParagraphCallback = () => {};
    const paragraphs:{id:string, renderNode:RenderNode}[] = [
      {id:paragraphId1, renderNode:new RenderNodeFakeWithId(paragraphId1)},
      {id:paragraphId2, renderNode:new RenderNodeFakeWithId(paragraphId2)},
      {id:paragraphId3, renderNode:new RenderNodeFakeWithId(paragraphId3)},
      {id:paragraphId4, renderNode:new RenderNodeFakeWithId(paragraphId4)},
      {id:paragraphId5, renderNode:new RenderNodeFakeWithId(paragraphId5)},
    ];
    const renderResult = await render(ParagraphCollectionView, {
      inputs:{
       paragraphs:paragraphs,
        addParagraphCallback:addParagraphCallback,
      },
      providers: [FakeComponentRegistryProvider]
    });
    const fixture = renderResult.fixture;
    const renderedParagraphs: string[] = fixture.debugElement.queryAll(By.directive(FakeComponentWithId)).map(debugElement =>
      debugElement.componentInstance.id()
    );
    const expectedParagraphs = [paragraphId1, paragraphId2, paragraphId3, paragraphId4, paragraphId5];
    expect(renderedParagraphs).toEqual(expectedParagraphs);
  });

  it('Should reorder paragraphs', async () => {
    const addParagraphCallback = () => {};
    const paragraphs:WritableSignal<{id:string, renderNode:RenderNode}[]> = signal([
      {id:paragraphId1, renderNode:new RenderNodeFakeWithId(paragraphId1)},
      {id:paragraphId2, renderNode:new RenderNodeFakeWithId(paragraphId2)},
      {id:paragraphId3, renderNode:new RenderNodeFakeWithId(paragraphId3)},
      {id:paragraphId4, renderNode:new RenderNodeFakeWithId(paragraphId4)},
      {id:paragraphId5, renderNode:new RenderNodeFakeWithId(paragraphId5)},
    ]);
    const renderResult = await render(ParagraphCollectionView, {
      bindings:[
        inputBinding('paragraphs', paragraphs),
        inputBinding('addParagraphCallback', addParagraphCallback)
      ],
      providers: [FakeComponentRegistryProvider]
    });
    const fixture = renderResult.fixture;
    const initiallyRenderedParagraphs: string[] = fixture.debugElement.queryAll(By.directive(FakeComponentWithId)).map(debugElement =>
      debugElement.componentInstance.id()
    );
    paragraphs.set([
      {id:paragraphId4, renderNode:new RenderNodeFakeWithId(paragraphId4)},
      {id:paragraphId1, renderNode:new RenderNodeFakeWithId(paragraphId1)},
      {id:paragraphId5, renderNode:new RenderNodeFakeWithId(paragraphId5)},
      {id:paragraphId3, renderNode:new RenderNodeFakeWithId(paragraphId3)},
      {id:paragraphId2, renderNode:new RenderNodeFakeWithId(paragraphId2)},
    ]);
    fixture.detectChanges();
    const reRenderedParagraphs: string[] = fixture.debugElement.queryAll(By.directive(FakeComponentWithId)).map(debugElement =>
      debugElement.componentInstance.id()
    );
    const expectedParagraphsInitiallyRendered = [paragraphId1, paragraphId2, paragraphId3, paragraphId4, paragraphId5];
    const expectedParagraphsReRendered = [paragraphId4, paragraphId1, paragraphId5, paragraphId3, paragraphId2];
    expect(initiallyRenderedParagraphs).toEqual(expectedParagraphsInitiallyRendered);
    expect(reRenderedParagraphs).toEqual(expectedParagraphsReRendered);
  });
});
