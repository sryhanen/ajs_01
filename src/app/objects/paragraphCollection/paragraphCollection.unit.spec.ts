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
import {ParagraphCollection} from './paragraphCollection';
import {ParagraphCollectionImpl} from './paragraphCollectionImpl';
import {FakeChannel} from '../channel/fakeChannel';
import {Requestable} from '../channel/requestable';
import {WebSocketPayloadImpl} from '../webSocket/webSocketPayload/webSocketPayloadImpl';
import {ServerNotebookFakeImpl} from '../../../test/fakes/server/notebook/serverNotebookFakeImpl';
import {RenderNode} from '../rendering/renderNode/renderNode';
import {
  ServerNotebookFakeWithParagraphs
} from '../../../test/fakes/server/notebook/withParagraphs/serverNotebookFakeWithParagraphs';
import {ServerParagraphFakeImpl} from '../../../test/fakes/server/paragraph/serverParagraphFakeImpl';
import {IdFakeImpl} from '../../../test/fakes/server/id/idFakeImpl';

describe('ParagraphCollection unit test', () => {
  let requestable: Requestable;
  let paragraphCollection: ParagraphCollection;

  it('Should have RenderNode', () => {
    requestable = new FakeChannel();
    const notebookState = new ServerNotebookFakeImpl().notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const renderNode:RenderNode = paragraphCollection.print()();
    expect(renderNode.inputs()()['paragraphs']).toBeDefined();
    expect(renderNode.inputs()()['addParagraphCallback']).toBeDefined();
  });

  it('RenderNode should have initial paragraphs without the first paragraph', () => {
    requestable = new FakeChannel();
    const paragraphs = [
      new ServerParagraphFakeImpl().paragraphState(),
      new ServerParagraphFakeImpl().paragraphState(),
      new ServerParagraphFakeImpl().paragraphState(),
    ];
    const notebookState = new ServerNotebookFakeWithParagraphs(new ServerNotebookFakeImpl(), paragraphs).notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const renderNode:RenderNode = paragraphCollection.print()();
    const expectedLength = paragraphs.length - 1;
    expect(renderNode.inputs()()['paragraphs']).toHaveLength(expectedLength);
  });

  it('Should have paragraphs without the first paragraph', () => {
    requestable = new FakeChannel();
    const paragraphs = [
      new ServerParagraphFakeImpl().paragraphState(),
      new ServerParagraphFakeImpl().paragraphState(),
      new ServerParagraphFakeImpl().paragraphState(),
    ];
    const notebookState = new ServerNotebookFakeWithParagraphs(new ServerNotebookFakeImpl(), paragraphs).notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    expect(paragraphCollection.paragraphs()()).toHaveLength(2);
  });

  it('addParagraphCallback should create request', () => {
    requestable = new FakeChannel();
    const notebookState = new ServerNotebookFakeImpl().notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const renderNode = paragraphCollection.print()();
    const index = 15;
    const requestSpy = vi.spyOn(requestable, 'request');
    (renderNode.inputs()()['addParagraphCallback'] as (index:number) => void)(index);
    const expectedRequest = {
      op: 'INSERT_PARAGRAPH',
      data: {index: index}
    };
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('Should request channel', () => {
    requestable = new FakeChannel();
    const notebookState = new ServerNotebookFakeImpl().notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const requestSpy = vi.spyOn(requestable, 'request');
    const request =  {
      op:'test',
      data: {}
    };
    paragraphCollection.request(request);
    expect(requestSpy).toHaveBeenCalledExactlyOnceWith(request);
  });

  it('Should handle EXECUTE_PARAGRAPH request', () => {
    requestable = new FakeChannel();
    const paragraphId = 'para1';
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(new ServerNotebookFakeImpl().notebookState()));
    const executeParagraphRequest = {
      op:'EXECUTE_PARAGRAPH',
      data:{
        paragraphId:paragraphId,
      }
    };
    const spy = vi.spyOn(requestable, 'request');
    paragraphCollection.request(executeParagraphRequest);
    const expectedRequest = {
      op:'START_EXECUTION',
      data:{
        paragraphId:paragraphId,
      }
    };
    expect(spy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
  });

  it('Should add paragraph, "PARAGRAPH_ADDED" response', () => {
    requestable = new FakeChannel();
    const fakeParagraph1 = new ServerParagraphFakeImpl().paragraphState();
    const paragraphs = [
      fakeParagraph1,
    ];
    const notebookState = new ServerNotebookFakeWithParagraphs(new ServerNotebookFakeImpl(), paragraphs).notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const paragraphState  = new ServerParagraphFakeImpl().paragraphState();
    const paragraphAddedResponse = {
      op:'PARAGRAPH_ADDED',
      data:{
        paragraph:paragraphState,
        index:0
      }
    };
    paragraphCollection.response(paragraphAddedResponse);
    expect(Object.entries(paragraphCollection.print()().inputs()()['paragraphs'])).toHaveLength(1);
  });

  it('Should add paragraph, "PARAGRAPH" response', () => {
    requestable = new FakeChannel();
    const fakeParagraph1 = new ServerParagraphFakeImpl().paragraphState();
    const paragraphs = [
      fakeParagraph1,
    ];
    const notebookState = new ServerNotebookFakeWithParagraphs(new ServerNotebookFakeImpl(), paragraphs).notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const paragraphState  = new ServerParagraphFakeImpl().paragraphState();
    const paragraphResponse = {
      op:'PARAGRAPH',
      data:paragraphState
    };
    paragraphCollection.response(paragraphResponse);
    expect(Object.entries(paragraphCollection.print()().inputs()()['paragraphs'])).toHaveLength(1);
  });

  it('Should not add paragraph if index is negative', () => {
    requestable = new FakeChannel();
    const notebookState = new ServerNotebookFakeImpl().notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const paragraphState  = new ServerParagraphFakeImpl().paragraphState();
    const paragraphAddedResponse = {
      op:'PARAGRAPH_ADDED',
      data:{
        paragraph:paragraphState,
        index:-1
      }
    };
    expect(() => paragraphCollection.response(paragraphAddedResponse)).toThrow();
  });

  it('Should not add paragraph if index is invalid', () => {
    requestable = new FakeChannel();
    const notebookState = new ServerNotebookFakeImpl().notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const paragraphState  = new ServerParagraphFakeImpl().paragraphState();
    const paragraphAddedResponse = {
      op:'PARAGRAPH_ADDED',
      data:{
        paragraph:paragraphState,
        index:1
      }
    };
    expect(() => paragraphCollection.response(paragraphAddedResponse)).toThrow();
  });

  it('Should remove paragraph', () => {
    requestable = new FakeChannel();
    const paragraphId = 'para1';
    const fakeParagraph1 = new ServerParagraphFakeImpl(new IdFakeImpl(paragraphId)).paragraphState();
    const fakeParagraph2 = new ServerParagraphFakeImpl().paragraphState();
    const paragraphs = [
      fakeParagraph1,
      fakeParagraph2
    ];
    const notebookState = new ServerNotebookFakeWithParagraphs(new ServerNotebookFakeImpl(), paragraphs).notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const paragraphRemovedResponse = {
      op:'PARAGRAPH_REMOVED',
      data:{
        paragraphId:paragraphId,
      }
    };
    const paragraphsBeforeRemove = paragraphCollection.print()().inputs()()['paragraphs'];
    paragraphCollection.response(paragraphRemovedResponse);
    const paragraphsAfterRemove = paragraphCollection.print()().inputs()()['paragraphs'];
    expect(Object.entries(paragraphsBeforeRemove)).toHaveLength(1);
    expect(Object.entries(paragraphsAfterRemove)).toHaveLength(0);
  });

  it('Should not remove paragraph', () => {
    requestable = new FakeChannel();
    const paragraphId = 'para1';
    const fakeParagraph = new ServerParagraphFakeImpl(new IdFakeImpl(paragraphId)).paragraphState();
    const paragraphs = [
      fakeParagraph
    ];
    const notebookState = new ServerNotebookFakeWithParagraphs(new ServerNotebookFakeImpl(), paragraphs).notebookState();
    paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    const wrongParagraphId = 'wrongParagraphId';
    const paragraphRemovedResponse = {
      op:'PARAGRAPH_REMOVED',
      data:{
        id:wrongParagraphId,
      }
    };
    expect(() => paragraphCollection.response(paragraphRemovedResponse)).toThrow();
  });

  describe('Moving paragraphs ', () => {
    const paragraphId1 = 'para1';
    const paragraphId2 = 'para2';
    const paragraphId3 = 'para3';

    beforeEach(() => {
      requestable = new FakeChannel();
      const sparkParagraph = new ServerParagraphFakeImpl().paragraphState();
      const fakeParagraph1 = new ServerParagraphFakeImpl(new IdFakeImpl(paragraphId1)).paragraphState();
      const fakeParagraph2 = new ServerParagraphFakeImpl(new IdFakeImpl(paragraphId2)).paragraphState();
      const fakeParagraph3 = new ServerParagraphFakeImpl(new IdFakeImpl(paragraphId3)).paragraphState();
      const paragraphs = [
        sparkParagraph,
        fakeParagraph1,
        fakeParagraph2,
        fakeParagraph3
      ];
      const notebookState = new ServerNotebookFakeWithParagraphs(new ServerNotebookFakeImpl(), paragraphs).notebookState();
      paragraphCollection = new ParagraphCollectionImpl(requestable, new WebSocketPayloadImpl(notebookState));
    });

    it('Should have initial order', () => {
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(1);
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(2);
    });

    it('Should move paragraph to top', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'top',
          paragraphId:paragraphId3
        }
      };
      paragraphCollection.request(moveParagraphRequest);
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(1);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(2);
    });

    it('Should move paragraph up', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'up',
          paragraphId:paragraphId3
        }
      };
      paragraphCollection.request(moveParagraphRequest);
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(1);
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(2);
    });

    it('Should not move paragraph down', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'down',
          paragraphId:paragraphId3
        }
      };
      paragraphCollection.request(moveParagraphRequest);
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(2);
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(1);
    });

    it('Should not move paragraph bottom', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'bottom',
          paragraphId:paragraphId3
        }
      };
      paragraphCollection.request(moveParagraphRequest);
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(2);
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(1);
    });

    it('Should move paragraph down', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'down',
          paragraphId:paragraphId1
        }
      };
      paragraphCollection.request(moveParagraphRequest);
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(1);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(2);
    });

    it('Should move paragraph bottom', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'bottom',
          paragraphId:paragraphId1
        }
      };
      paragraphCollection.request(moveParagraphRequest);
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(2);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(1);
    });

    it('Should not move paragraph top', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'top',
          paragraphId:paragraphId1
        }
      };
      paragraphCollection.request(moveParagraphRequest);
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(1);
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(2);
    });

    it('Should not move paragraph up', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'up',
          paragraphId:paragraphId1
        }
      };
      paragraphCollection.request(moveParagraphRequest);
      const paragraphs = paragraphCollection.print()().inputs()()['paragraphs'] as {id:string, renderNode:RenderNode}[];
      expect(paragraphs.findIndex(p => p.id === paragraphId1)).toEqual(0);
      expect(paragraphs.findIndex(p => p.id === paragraphId2)).toEqual(1);
      expect(paragraphs.findIndex(p => p.id === paragraphId3)).toEqual(2);
    });

    it('Should send request on moving paragraph to bottom', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'bottom',
          paragraphId:paragraphId1
        }
      };
      const requestSpy = vi.spyOn(requestable, 'request');
      paragraphCollection.request(moveParagraphRequest);
      const expectedRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          paragraphId: paragraphId1,
          index: 3
        }
      };
      expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
    });

    it('Should send request on moving paragraph down', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'down',
          paragraphId:paragraphId1
        }
      };
      const requestSpy = vi.spyOn(requestable, 'request');
      paragraphCollection.request(moveParagraphRequest);
      const expectedRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          paragraphId: paragraphId1,
          index: 2
        }
      };
      expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
    });

    it('Should send request on moving paragraph top', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'top',
          paragraphId:paragraphId3
        }
      };
      const requestSpy = vi.spyOn(requestable, 'request');
      paragraphCollection.request(moveParagraphRequest);
      const expectedRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          paragraphId: paragraphId3,
          index: 1
        }
      };
      expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
    });

    it('Should send request on moving paragraph up', () => {
      const moveParagraphRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          position:'up',
          paragraphId:paragraphId3
        }
      };
      const requestSpy = vi.spyOn(requestable, 'request');
      paragraphCollection.request(moveParagraphRequest);
      const expectedRequest = {
        op:'MOVE_PARAGRAPH',
        data:{
          paragraphId: paragraphId3,
          index: 2
        }
      };
      expect(requestSpy).toHaveBeenCalledExactlyOnceWith(expectedRequest);
    });
  });
});
