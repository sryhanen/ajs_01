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
import {EditorStyle} from './editorStyle';
import {EditorStyleImpl} from './editorStyleImpl';
import ace from 'ace-builds';
import {FakeChannel} from '../../../channel/fakeChannel';
import {ServerParagraphFakeImpl} from '../../../../../test/fakes/server/paragraph/serverParagraphFakeImpl';
import {Requestable} from '../../../channel/requestable';
import {WebSocketPayload} from '../../../webSocket/webSocketPayload/webSocketPayload';
import {WebSocketPayloadImpl} from '../../../webSocket/webSocketPayload/webSocketPayloadImpl';
import {ServerEditorFakeImpl} from '../../../../../test/fakes/server/editor/serverEditorFakeImpl';
import {
  ServerParagraphFakeWithEditor
} from '../../../../../test/fakes/server/paragraph/withEditor/serverParagraphFakeWithEditor';
import {
  ServerEditorFakeWithLineNumberVisibility
} from '../../../../../test/fakes/server/editor/withLineNumberVisibility/serverEditorFakeWithLineNumberVisibility';

describe('EditorStyle unit test', () => {
  let aceEditor:ace.Ace.Editor;
  let requestable:Requestable;
  let paragraphState:WebSocketPayload;
  let editorStyle:EditorStyle;


  it('Should have RenderNode', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    expect(editorStyle.print()().isStub()).toBe(false);
  });

  it('Should print fontSizeOptions', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    expect(editorStyle.print()().inputs()()['fontSizeOptions']).toBeDefined();
  });

  it('Should print currentFontSize', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    expect(editorStyle.print()().inputs()()['currentFontSize']).toBeDefined();
  });

  it('Should print displayLineNumbers', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    expect(editorStyle.print()().inputs()()['displayLineNumbers']).toBeDefined();
  });

  it('Should print updateFontSizeCallback', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    expect(editorStyle.print()().inputs()()['updateFontSizeCallback']).toBeDefined();
  });

  it('Should print updateLineNumberVisibilityCallback', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    expect(editorStyle.print()().inputs()()['updateLineNumberVisibilityCallback']).toBeDefined();
  });

  it('Should apply fontSize to editor', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    const editorState = new ServerEditorFakeImpl('');
    const paragraphStateWithEditor = new ServerParagraphFakeWithEditor(new ServerParagraphFakeImpl(), editorState);
    paragraphState = new WebSocketPayloadImpl(paragraphStateWithEditor.paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    editorStyle.apply();
    expect(aceEditor.getFontSize()).toEqual(editorState.editorState().style.fontSize);
  });

  it('Should hide aceEditor line numbers', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    const editorState = new ServerEditorFakeImpl('');
    const paragraphStateWithEditor = new ServerParagraphFakeWithEditor(new ServerParagraphFakeImpl(), editorState);
    paragraphState = new WebSocketPayloadImpl(paragraphStateWithEditor.paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    editorStyle.apply();
    expect(aceEditor.renderer.getShowGutter()).toBe(false);
  });

  it('Should show aceEditor line numbers', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    const editorState =new ServerEditorFakeWithLineNumberVisibility(new ServerEditorFakeImpl(''), true);
    const paragraphStateWithEditor = new ServerParagraphFakeWithEditor(new ServerParagraphFakeImpl(), editorState);
    paragraphState = new WebSocketPayloadImpl(paragraphStateWithEditor.paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    editorStyle.apply();
    expect(aceEditor.renderer.getShowGutter()).toBe(true);
  });

  it('Should update aceEditor fontSize when evoking updateFontSizeCallback', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    const newFontSize = 512;
    (editorStyle.print()().inputs()()['updateFontSizeCallback'] as (fontSize:number) => void)(newFontSize);
    expect(aceEditor.getFontSize()).toEqual(newFontSize);
  });

  it('Should send request when evoking updateFontSizeCallback', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    const newFontSize = 512;
    const requestSpy = vi.spyOn(requestable, 'request');
    (editorStyle.print()().inputs()()['updateFontSizeCallback'] as (fontSize:number) => void)(newFontSize);
    const expectedRequest = {
      op:'EDITOR_STYLE',
      data:{
        fontSize:newFontSize
      }
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('Should update aceEditor line number visibility when evoking updateLineNumberVisibilityCallback', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    const editorState = new ServerEditorFakeWithLineNumberVisibility(new ServerEditorFakeImpl(''), true);
    const paragraphStateWithEditor = new ServerParagraphFakeWithEditor(new ServerParagraphFakeImpl(), editorState);
    paragraphState = new WebSocketPayloadImpl(paragraphStateWithEditor.paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    (editorStyle.print()().inputs()()['updateLineNumberVisibilityCallback'] as (lineNumberVisibility:boolean) => void)(false);
    expect(aceEditor.renderer.getShowGutter()).toEqual(false);
  });

  it('Should send request when evoking updateLineNumberVisibilityCallback', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    const requestSpy = vi.spyOn(requestable, 'request');
    (editorStyle.print()().inputs()()['updateLineNumberVisibilityCallback'] as (lineNumberVisibility:boolean) => void)(false);
    const expectedRequest = {
      op:'EDITOR_STYLE',
      data:{
        lineNumberVisibility:false,
      }
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('Should configure editor on EDITOR_STYLE response', () => {
    aceEditor = ace.edit();
    requestable = new FakeChannel();
    const initialLineNumberVisibility = true;
    const editorState = new ServerEditorFakeWithLineNumberVisibility(new ServerEditorFakeImpl(''), initialLineNumberVisibility);
    const paragraphStateWithEditor = new ServerParagraphFakeWithEditor(new ServerParagraphFakeImpl(), editorState);
    paragraphState = new WebSocketPayloadImpl(paragraphStateWithEditor.paragraphState());
    editorStyle = new EditorStyleImpl(aceEditor, requestable, paragraphState);
    const fontSize = 634;
    const response = {
      op:'EDITOR_STYLE',
      data:{
        lineNumberVisibility:!initialLineNumberVisibility,
        fontSize:fontSize,
      }
    };
    editorStyle.response(response);
    expect(aceEditor.getFontSize()).toEqual(fontSize);
    expect(aceEditor.renderer.getShowGutter()).toBe(!initialLineNumberVisibility);
  });
});
