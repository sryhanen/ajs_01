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
import {EditorView} from './editorView';
import {ComponentRef} from '@angular/core';
import {WebSocketPayloadImpl} from '../../../../objects/webSocket/webSocketPayload/webSocketPayloadImpl';
import {EditorStateRule} from '../../../../objects/paragraph/editor/editorRule/editorStateRule/editorStateRule';
import ace from 'ace-builds';
import {RenderNode} from '../../../../objects/rendering/renderNode/renderNode';
import {RenderNodeFake} from '../../../../../test/fakes/app/renderNode/renderNodeFake';
import {
  FakeComponentRegistryProvider
} from '../../../../../test/fakes/app/componentRegistry/fakeComponentRegistryProvider';
import {ServerParagraphFakeImpl} from '../../../../../test/fakes/server/paragraph/serverParagraphFakeImpl';
import {
  ServerParagraphFakeWithEditor
} from '../../../../../test/fakes/server/paragraph/withEditor/serverParagraphFakeWithEditor';
import {ServerEditorFakeImpl} from '../../../../../test/fakes/server/editor/serverEditorFakeImpl';

describe('EditorView functional test', () => {
  let componentRef:ComponentRef<EditorView>;
  let container: HTMLElement;
  let editorStyle:RenderNode;
  let editor:ace.Ace.Editor;

  beforeEach(async () => {
    editorStyle = new RenderNodeFake();
    editor = ace.edit();
    const renderResult = await render(EditorView, {
      inputs:{
        editor:editor,
        editorStyle:editorStyle,
        editorRules:[],
        cleanUpEditorCallback: () => {}
      },
      providers: [FakeComponentRegistryProvider]
    });
    componentRef = renderResult.fixture.componentRef;
    container = renderResult.container;
  });

  it('Should have rendered ace editor', () => {
    expect(container.querySelector('.ace_editor')).not.toBeNull();
  });

  it('Should re-render editor on editorRule update', () => {
    const editorTextContent = 'some text content';
    const fakeParagraph = new ServerParagraphFakeWithEditor(new ServerParagraphFakeImpl(), new ServerEditorFakeImpl(editorTextContent));
    const paragraphState =  new WebSocketPayloadImpl(fakeParagraph.paragraphState());
    componentRef.setInput('editorRules', [
      new EditorStateRule(paragraphState)
    ]);
    componentRef.changeDetectorRef.detectChanges();
    const activeEditor = ace.edit(container.querySelector('.ace_editor') as HTMLElement);
    expect(activeEditor.getValue()).toEqual(editorTextContent);
  });
});

