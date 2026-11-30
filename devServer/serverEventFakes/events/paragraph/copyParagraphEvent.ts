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
import {ServerEventFake} from '../../serverEventFake';
import {WebSocketResponse} from '../../../../src/app/objects/webSocket/response/webSocketResponse';
import {WebSocket} from 'ws';
import NoteServiceImpl from '../../../services/noteService/noteServiceImpl';
import {
  ParagraphAddedServerResponse
} from '../../../../src/test/fakes/server/webSocketResponses/paragraphAdded/paragraphAddedServerResponse';
import {IdFakeImpl} from '../../../../src/test/fakes/server/id/idFakeImpl';
import {ServerParagraphState} from '../../../../src/test/fakes/server/paragraph/serverParagraphState';
import {ServerExecutionFakeImpl} from '../../../../src/test/fakes/server/execution/serverExecutionFakeImpl';

export class CopyParagraphEvent implements ServerEventFake {
  private readonly  _webSocket: WebSocket;
  private readonly _eventId: string;
  private readonly _noteService: NoteServiceImpl;

  constructor(webSocket:WebSocket, noteService: NoteServiceImpl) {
    this._webSocket = webSocket;
    this._noteService = noteService;
    this._eventId = 'COPY_PARAGRAPH';
  }

  eventId(): string {
    return this._eventId;
  }

  handle(webSocketResponseFromClient: WebSocketResponse): void {
    const noteId = webSocketResponseFromClient.dataAsWebSocketPayload().stringProperty('noteId');
    const paragraphId = webSocketResponseFromClient.dataAsWebSocketPayload().stringProperty('paragraphId');
    const notebook = this._noteService.find(noteId);
    const paragraphToCopy: ServerParagraphState = JSON.parse(JSON.stringify(notebook.paragraphs.find(p => p.id === paragraphId)));
    const paragraphToCopyIndex = notebook.paragraphs.findIndex(p => p.id === paragraphId);
    let newParagraphIndex = paragraphToCopyIndex;
    if(paragraphToCopyIndex > 1) {
      newParagraphIndex -= 1;
    }
    paragraphToCopy.id = new IdFakeImpl().id();
    paragraphToCopy.execution = new ServerExecutionFakeImpl().executionState();
    delete paragraphToCopy.output;
    notebook.paragraphs.splice(newParagraphIndex, 0, paragraphToCopy);
    this._noteService.update(notebook);
    const paragraphAddedMessage = new ParagraphAddedServerResponse(paragraphToCopy, newParagraphIndex);
    this._webSocket.send(paragraphAddedMessage.toJson());
  }
}
