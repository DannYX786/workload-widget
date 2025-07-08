import React, { useEffect, useState } from 'react';
import mondaySdk from 'monday-sdk-js';
import { PDFDocument, rgb } from 'pdf-lib';
import { jsPDF } from 'jspdf';
import PPTXGenJS from 'pptxgenjs';
import { saveAs } from 'file-saver';
import {
  FormControl,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  Button,
  Box,
  Typography,
  Modal,
  IconButton,
  InputLabel
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import DragIndicator from '@mui/icons-material/DragIndicator';
import { Worker, Viewer } from '@react-pdf-viewer/core';
import '@react-pdf-viewer/core/lib/styles/index.css';
import './form.css'


const monday = mondaySdk();

const App=({fontCol, bgCol, logo, appName})=> {
  const [columns, setColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [selectedSubItem, setSelectedSubItem] = useState(false);
  const [selectedColumns2, setSelectedColumns2] = useState([]);
  const [subitems, setSubitems] = useState([]);
  const [subitemOrder, setSubitemOrder] = useState([]);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [isFilesSelected, setIsFilesSelected] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState([]);


  useEffect(() => {
    monday.get('context').then(res => {
      const boardId = res.data?.boardId;
      console.log(res.data);
      console.log("The board id is:",boardId)
      if (!boardId || typeof boardId !== "number") {
        console.error("Invalid board ID:", boardId);
        return;
      }
      try {
        monday.api(`
          query {
            boards(ids: ${boardId}) {
              columns {
                id
                title
              }
              items_page {
                items {
                  id
                  name
                }
              }
            }
          }
        `).then(columnsRes => {
          const board = columnsRes?.data?.boards?.[0];
          console.log("The board data is:", board);
        if (board) {
          const columns = [...board.columns];
          columns.shift(); // Remove first column (e.g. Status)
          setColumns(columns);
          setItems(board.items_page.items);
          console.log("The columns are: ", columns)
          console.log("The items are:",items)
        }})
      } catch (error) {
        console.error("Failed to fetch board data:", error);
      }
      
    });
  }, []);

  const handleColumnSelect = (event) => {
    const { value } = event.target;
    const updatedValue = value.filter((id) => id !== 'subitems'); // Remove duplicate 'subitems'
    setSelectedColumns2(updatedValue);
    setSelectedColumns(value);
    setSelectedSubItem(value.includes('subitems'));
    setIsFilesSelected(value.includes('files'));
  };

  const handleColumnRemove = (id) => {
    const updatedColumns = selectedColumns.filter((columnId) => columnId !== id);
    setSelectedColumns(updatedColumns);
    setSelectedColumns2(updatedColumns.filter((columnId) => columnId !== 'subitems'));
    if (!updatedColumns.includes('subitems')) setSelectedSubItem(false);
    if (!updatedColumns.includes('files')) setIsFilesSelected(false);
  };

  const handleSelectAll = () => {
    const allColumns = columns.map((column) => column.id);
    setSelectedColumns(allColumns);
    setSelectedColumns2(allColumns.filter((id) => id !== 'subitems'));
    if (allColumns.includes('subitems')) {
      setSelectedSubItem(true);
    }
    if (allColumns.includes('files')) {
      setIsFilesSelected(true);
    }
  };

  const handleRemoveAll = () => {
    setSelectedColumns([]);
    setSelectedColumns2([]);
    setSelectedSubItem(false);
    setIsFilesSelected(false);
  };

  const getBase64FromUrl = async (url) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
      }
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          resolve(reader.result.split(',')[1]);
        };
        reader.onerror = reject;
      });
    } catch (error) {
      console.error(`Error fetching file from URL: ${url}`, error);
      throw error;
    }
  };
  const convertDriveLinkToPdf = async (fileUrl) => {
    try {
      const fileIdMatch = fileUrl.match(/[-\w]{25,}/);
      if (!fileIdMatch) throw new Error("Invalid Google Drive link");

      const fileId = fileIdMatch[0];
      const exportUrl = `https://docs.google.com/document/d/${fileId}/export?format=pdf`;

      const response = await fetch(exportUrl);
      if (!response.ok) throw new Error("Failed to export Google Docs to PDF");

      return await response.arrayBuffer();
    } catch (error) {
      console.error(`Error converting Google Docs link to PDF: ${fileUrl}`, error);
      const doc = new jsPDF();
      doc.text("An error occurred while processing the Google Docs link.", 10, 10);
      return doc.output("arraybuffer");
    }
  };

  const convertPptToPdf = async (blob) => {
    try {
      // Load the PPTX file
      const pptx = new PPTXGenJS();
      await pptx.load(blob);
  
      // Create a new PDF document
      const pdfDoc = await PDFDocument.create();
  
      // Iterate over each slide in the PPTX
      for (let i = 0; i < pptx.slides.length; i++) {
        const slide = pptx.slides[i];
  
        // Convert the slide to an image (using canvas)
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 960;
        canvas.height = 540;
  
        // Render the slide onto the canvas
        slide.render(ctx);
  
        // Convert the canvas to an image
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        const imageBytes = await fetch(imageDataUrl).then((res) => res.arrayBuffer());
  
        // Add a page to the PDF document
        const page = pdfDoc.addPage([canvas.width, canvas.height]);
  
        // Embed the image into the PDF
        const image = await pdfDoc.embedJpg(imageBytes);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: canvas.width,
          height: canvas.height,
        });
      }
  
      // Save the PDF and return it as a Blob
      return await pdfDoc.save();
    } catch (error) {
      console.error('Error converting PPTX to PDF:', error);
      throw error;
    }
  };
  

  // Convert various file types to PDF
  const convertToPdf = async (fileUrl) => {
    try {
      if (fileUrl.includes("docs.google.com/document")) {
        return await convertDriveLinkToPdf(fileUrl);
      }

      // Existing handling code for other file types...
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${fileUrl}: ${response.statusText}`);
      }
      const blob = await response.blob();
      const fileType = blob.type;

      if (fileType === "application/pdf") {
        return await blob.arrayBuffer(); // Already a PDF
      }

      const doc = new jsPDF();

      if (["image/jpeg", "image/png", "image/jpg"].includes(fileType)) {
        const image = new Image();
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        return new Promise((resolve, reject) => {
          reader.onload = () => {
            image.src = reader.result;
            image.onload = () => {
              const width = doc.internal.pageSize.getWidth();
              const height = doc.internal.pageSize.getHeight();
              doc.addImage(image, fileType.replace("image/", "").toUpperCase(), 0, 0, width, height);
              resolve(doc.output("arraybuffer"));
            };
            image.onerror = reject;
          };
          reader.onerror = reject;
        });
      } else if (fileType === "application/vnd.ms-powerpoint" || fileType === "application/vnd.openxmlformats-officedocument.presentationml.presentation") {
        const pptToPdfBuffer = await convertPptToPdf(blob);
        return pptToPdfBuffer;
      } else {
        // Handle unsupported file types
        const text = `Unsupported file type or content from ${fileUrl}.`;
        doc.text(text, 10, 10);
        return doc.output("arraybuffer");
      }
    } catch (error) {
      console.error(`Error converting file to PDF: ${fileUrl}`, error);
      const doc = new jsPDF();
      doc.text("An error occurred while processing the file.", 10, 10);
      return doc.output("arraybuffer");
    }
  };


  const mergePdfs = async (pdfDoc, pdfUrl) => {
    try {
      let pdfArrayBuffer;

      if (pdfUrl.endsWith('.pdf')) {
        const pdfResponse = await fetch(pdfUrl);
        pdfArrayBuffer = await pdfResponse.arrayBuffer();
      } else {
        pdfArrayBuffer = await convertToPdf(pdfUrl);
      }

      const pdfToMerge = await PDFDocument.load(pdfArrayBuffer);
      const copiedPages = await pdfDoc.copyPages(pdfToMerge, pdfToMerge.getPageIndices());
      copiedPages.forEach(page => pdfDoc.addPage(page));
    } catch (error) {
      console.error(`Error merging PDF from URL: ${pdfUrl}`, error);
    }
  };

  const generatePDFContent = async () => {
    const mergedPdf = await PDFDocument.create();
  
    for (const itemId of selectedItemIds) {
      const queryItemDetails = `
        query {
          items(ids: ${itemId}) {
            name
            column_values(ids: [${selectedColumns2.map((id) => `"${id}"`).join(',')}]) {
              id
              text
            }
          }
        }
      `;
      const queryBoardAssets = `
        query {
          items(ids: ${itemId}) {
            column_values {
              value
            }
            assets {
              public_url
            }
          }
        }
      `;
      
      const itemValuesRes = await monday.api(queryItemDetails);
      const item = itemValuesRes.data.items[0];
      const itemName = item.name;
    
      const columnValues = item.column_values.filter((value) => value.id !== 'name');
      const subitemsData = [];
    
      if (selectedSubItem) {
        const querySubitems = `
        query {
          items(ids: ${itemId}) {
            subitems {
              id
              name
              column_values {
                id
                text
                value
              }
            }
          }
        }
      `;
        const subitemsRes = await monday.api(querySubitems);
        subitemsData.push(...subitemsRes.data.items[0].subitems);
      }
  
      const assetsRes = await monday.api(queryBoardAssets);
      const fileAssets = isFilesSelected ? assetsRes.data.items[0].assets || [] : [];
    
      const doc = new jsPDF();
      const pageHeight = doc.internal.pageSize.height;
      const pageMargin = 10;
      const maxLineWidth = 180;
      const lineHeight = 10;
      let yOffset = pageMargin;
    
      const addText = (name, value, x, valueOffset = 50) => {
        const nameWidth = doc.getTextWidth(name);
        if (nameWidth > valueOffset - 10) {
          valueOffset = nameWidth + 10;
        }
    
        const lines = doc.splitTextToSize(value, maxLineWidth - valueOffset);
        if (yOffset + lines.length * lineHeight > pageHeight - pageMargin) {
          doc.addPage();
          yOffset = pageMargin;
        }
    
        doc.setFont('helvetica', 'bold');
        doc.text(name, x, yOffset);
        doc.setFont('helvetica', 'normal');
        doc.text(lines, valueOffset, yOffset);
        yOffset += lines.length * lineHeight;
      };
  
      const addClickableLink = (name, url, x, valueOffset = 50) => {
        const nameWidth = doc.getTextWidth(name);
        if (nameWidth > valueOffset - 10) {
          valueOffset = nameWidth + 10;
        }
    
        const wrappedUrl = doc.splitTextToSize(url, maxLineWidth - valueOffset);
        if (yOffset + wrappedUrl.length * lineHeight > pageHeight - pageMargin) {
          doc.addPage();
          yOffset = pageMargin;
        }
    
        doc.setFont('helvetica', 'bold');
        doc.text(name, x, yOffset);
        doc.setFont('helvetica', 'normal');
        wrappedUrl.forEach((line, index) => {
          doc.textWithLink(line, valueOffset, yOffset + index * lineHeight, { url });
        });
        yOffset += wrappedUrl.length * lineHeight;
      };
    
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(`${itemName}`, 10, yOffset);
      yOffset += 15;
    
      doc.setFontSize(12);
    
      for (const selectedColumnId of selectedColumns) {
        const columnValue = columnValues.find((value) => value.id === selectedColumnId);
    
        if (columnValue) {
          let columnName = columns.find((column) => column.id === selectedColumnId)?.title || columnValue.id;
          if (columnName.toLowerCase() === 'files') {
            const fileUrl = fileAssets.find(asset => asset.public_url);
            if (fileUrl) {
              addClickableLink(`${columnName}:`, fileUrl.public_url, 10);
            } else {
              addText(`${columnName}:`, 'N/A', 10);
            }
          } else {
            addText(`${columnName}:`, columnValue.text || 'N/A', 10);
          }
        }
      }
    
      if (selectedSubItem && subitemsData.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('Subitems:', 10, yOffset);
        yOffset += 10;
    
        doc.setFontSize(12);
    
        subitemsData.forEach((subitem) => {
          addText(`Subitem:`, subitem.name, 10);
    
          const subitemColumns = subitem.column_values.filter((value) => value.id !== 'name');
          subitemColumns.forEach((subitemColumn) => {
            let columnName = columns.find((column) => column.id === subitemColumn.id)?.title || subitemColumn.id;
            if (columnName.toLowerCase() === 'date0') columnName='Date';
            addText(`${columnName}:`, subitemColumn.text || 'N/A', 20);
          });
    
          yOffset += 10;
        });
      }
    
      const primaryPdf = await PDFDocument.load(doc.output('arraybuffer'));
      const copiedPages = await mergedPdf.copyPages(primaryPdf, primaryPdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    
      if (isFilesSelected && fileAssets.length > 0) {
        for (const asset of fileAssets) {
          const fileUrl = asset.public_url || columnValues.find(col => col.id === 'files')?.column_values.value;
          if (fileUrl) {
            await mergePdfs(mergedPdf, fileUrl);
          }
        }
      }
    }
  
    const mergedPdfBytes = await mergedPdf.save();
    return new Blob([mergedPdfBytes], { type: 'application/pdf' });
  };
  


  const handleGeneratePDF = async () => {
    try {
      const pdfBlob = await generatePDFContent();
      saveAs(pdfBlob, 'merged_items.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };
  
  const handlePreviewPDF = async () => {
    try {
      const docBlob = await generatePDFContent();
      const url = URL.createObjectURL(docBlob);
      setPdfPreviewUrl(url);
      setIsPreviewOpen(true);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };
  

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
    setPdfPreviewUrl(null);
  };

  const onDragEnd = (result) => {
    if (!result.destination) {
      return;
    }

    if (result.type === 'COLUMN') {
      const reorderedColumns = Array.from(selectedColumns);
      const [moved] = reorderedColumns.splice(result.source.index, 1);
      reorderedColumns.splice(result.destination.index, 0, moved);
      setSelectedColumns(reorderedColumns);
    } else if (result.type === 'SUBITEM') {
      const reorderedSubitems = Array.from(subitemOrder);
      const [moved] = reorderedSubitems.splice(result.source.index, 1);
      reorderedSubitems.splice(result.destination.index, 0, moved);
      setSubitemOrder(reorderedSubitems);
    }
  };

  return (
<>
    <div className="company">
      <img src={logo} alt="Company logo" style={{ height: "35px", width: "42px", position: "absolute", left: "0px" }} />
      <div className="name" >
        <b><span style={{ whiteSpace: "nowrap", height: "19px", color: fontCol }}>{appName}</span></b>
        <span style={{ height: "16px", textAlign: "left", color: fontCol }}> by Satisfaction Drivers</span>
      </div>
    </div>

    <Box sx={{ padding: 2, color:fontCol}}>
      <Typography variant="h4" gutterBottom>
      <label style={{ color: fontCol }}>

        Generate PDF from Selected Columns
        </label></Typography>
      <FormControl variant="outlined" fullWidth margin="normal" >
  <InputLabel style={{ color: fontCol }}>Select Items</InputLabel>


  <Select
    multiple
    value={selectedItemIds}
    onChange={(e) => setSelectedItemIds(e.target.value)}
    label="Select Items"
    renderValue={(selected) => selected.map((id) => items.find((item) => item.id === id)?.name).join(', ')}
  >
    {items.map((item) => (
      <MenuItem key={item.id} value={item.id}>
        <Checkbox checked={selectedItemIds.includes(item.id)} />
        <ListItemText primary={item.name} />
      </MenuItem>
    ))}
  </Select>
</FormControl>

      <FormControl variant="outlined" fullWidth margin="normal">
        <InputLabel style={{ color: fontCol }} >Select Columns</InputLabel>
        <Select
          multiple
          value={selectedColumns}
          onChange={handleColumnSelect}
          label="Select Columns"
          renderValue={(selected) => selected.map((id) => columns.find((column) => column.id === id)?.title).join(', ')}
        >
          {columns.map((column) => (
            <MenuItem key={column.id} value={column.id}>
              <Checkbox checked={selectedColumns.includes(column.id)} />
              <ListItemText primary={column.title} />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      
          <Button variant="contained" onClick={handleRemoveAll} sx={{ marginRight: 3, marginBottom: 2 }}>
            Remove All
          </Button>
          <Button variant="contained" onClick={handleSelectAll} sx={{ marginRight: 3, marginBottom: 2 }}>
            Select All
          </Button>
        
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="columns" type="COLUMN">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef}>
              {selectedColumns.map((id, index) => {
                const column = columns.find((column) => column.id === id);
                return (
                  <Draggable key={id} draggableId={id} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', padding: 1, border: '1px solid gray', marginBottom: 1 }}>
                          <DragIndicator />
                          <Box sx={{ marginLeft: 1 }}>
                            {column?.title}
                          </Box>
                          <IconButton size="small" onClick={() => handleColumnRemove(id)} sx={{ marginLeft: 'auto' }}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
        {selectedSubItem && (
          <Droppable droppableId="subitems" type="SUBITEM">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef}>
                {subitemOrder.map((id, index) => {
                  const subitem = subitems.find((sub) => sub.id === id);
                  return (
                    <Draggable key={id} draggableId={id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', padding: 1, border: '1px solid gray', marginBottom: 1 }}>
                            <DragIndicator />
                            <Box sx={{ marginLeft: 1 }}>
                              {subitem?.name}
                            </Box>
                            <IconButton size="small" onClick={() => handleColumnRemove(id)} sx={{ marginLeft: 'auto' }}>
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </div>
                      )}
                    </Draggable>
                  );
                })}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        )}
      </DragDropContext>
      
          <Button variant="contained" color="secondary" onClick={handlePreviewPDF} sx={{ marginRight: 3, marginBottom: 2 }}>
          <label style={{ color: fontCol }}>

            Preview PDF
            </label>
          </Button>
          <Button variant="contained" color="primary" onClick={handleGeneratePDF} sx={{ marginRight: 3, marginBottom: 2 }}>
          <label style={{ color: fontCol }}>

            Generate PDF
            </label>
          </Button>
        
      <Modal open={isPreviewOpen} onClose={handleClosePreview}>
        <Box sx={{ width: '80%', height: '80%', margin: 'auto', marginTop: '5%', backgroundColor: bgCol, padding: 2, overflow: 'auto' }}>
          {pdfPreviewUrl && (
            <Worker workerUrl={`https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js`}>
              <Viewer fileUrl={pdfPreviewUrl} />
            </Worker>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
            <Button variant="contained" color="primary" onClick={handleClosePreview}>
            <label style={{ color: fontCol }}>
              Close Preview
              </label>
            </Button>
            <Button variant="contained" color="primary" onClick={handleGeneratePDF}>
            <label style={{ color: fontCol }}>

              Generate PDF
              </label>
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
    </>
  );
}

export default App;