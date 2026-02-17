import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import '@kitware/vtk.js/Rendering/Profiles/Geometry';

import vtkRenderWindow from '@kitware/vtk.js/Rendering/Core/RenderWindow';
import vtkRenderer from '@kitware/vtk.js/Rendering/Core/Renderer';
import vtkOpenGLRenderWindow from '@kitware/vtk.js/Rendering/OpenGL/RenderWindow';
import vtkRenderWindowInteractor from '@kitware/vtk.js/Rendering/Core/RenderWindowInteractor';
import vtkInteractorStyleTrackballCamera from '@kitware/vtk.js/Interaction/Style/InteractorStyleTrackballCamera';
import vtkPLYReader from '@kitware/vtk.js/IO/Geometry/PLYReader';
import vtkSTLReader from '@kitware/vtk.js/IO/Geometry/STLReader';
import vtkMapper from '@kitware/vtk.js/Rendering/Core/Mapper';
import vtkActor from '@kitware/vtk.js/Rendering/Core/Actor';
import vtkPolyDataNormals from '@kitware/vtk.js/Filters/Core/PolyDataNormals';
import vtkOrientationMarkerWidget from '@kitware/vtk.js/Interaction/Widgets/OrientationMarkerWidget';
import vtkAxesActor from '@kitware/vtk.js/Rendering/Core/AxesActor';
import vtkCellPicker from '@kitware/vtk.js/Rendering/Core/CellPicker';
import vtkSphereSource from '@kitware/vtk.js/Filters/Sources/SphereSource';
import vtkLineSource from '@kitware/vtk.js/Filters/Sources/LineSource';
import vtkCoordinate from '@kitware/vtk.js/Rendering/Core/Coordinate';

import { createSphereActor, createLineActor } from '../../utils/vtkUtils';

export interface VtkViewerProps {
    url: string;
    bgColor?: [number, number, number];
    actorColor?: [number, number, number];
    representation?: 0 | 1 | 2;
    isMeasuring?: boolean;
    onResetCamera?: () => void;
}

export interface VtkViewerHandle {
    resetCamera: () => void;
}

const VtkViewer = forwardRef<VtkViewerHandle, VtkViewerProps>(({
    url,
    bgColor = [0.1, 0.1, 0.1],
    actorColor = [199 / 255, 125 / 255, 116 / 255],
    representation = 2,
    isMeasuring = false,
}, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const labelRef = useRef<HTMLDivElement>(null);

    const vtkRef = useRef<{
        rw: ReturnType<typeof vtkRenderWindow.newInstance>;
        renderer: ReturnType<typeof vtkRenderer.newInstance>;
        gl: ReturnType<typeof vtkOpenGLRenderWindow.newInstance>;
        actor: ReturnType<typeof vtkActor.newInstance>;
        mapper: ReturnType<typeof vtkMapper.newInstance>;
        interactor: ReturnType<typeof vtkRenderWindowInteractor.newInstance>;
        picker: ReturnType<typeof vtkCellPicker.newInstance>;
        measureAssets: {
            p1: { actor: ReturnType<typeof vtkActor.newInstance>; source: ReturnType<typeof vtkSphereSource.newInstance> };
            p2: { actor: ReturnType<typeof vtkActor.newInstance>; source: ReturnType<typeof vtkSphereSource.newInstance> };
            line: { actor: ReturnType<typeof vtkActor.newInstance>; source: ReturnType<typeof vtkLineSource.newInstance> };
        }
    } | null>(null);

    const [loading, setLoading] = useState(false);

    // Measurement State
    const [points, setPoints] = useState<[number, number, number][]>([]);

    // Expose methods
    useImperativeHandle(ref, () => ({
        resetCamera: () => {
            if (vtkRef.current) {
                vtkRef.current.renderer.resetCamera();
                vtkRef.current.rw.render();
            }
        }
    }));

    // Initialize VTK
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const rw = vtkRenderWindow.newInstance();
        const ren = vtkRenderer.newInstance();
        rw.addRenderer(ren);

        const gl = vtkOpenGLRenderWindow.newInstance();
        gl.setContainer(container);
        const rect = container.getBoundingClientRect();
        gl.setSize(rect.width, rect.height);
        rw.addView(gl);

        const iren = vtkRenderWindowInteractor.newInstance();
        iren.setView(gl);
        iren.initialize();
        iren.bindEvents(container);
        iren.setInteractorStyle(vtkInteractorStyleTrackballCamera.newInstance());

        const picker = vtkCellPicker.newInstance();
        picker.setTolerance(0.01);

        // Axes Widget
        const axes = vtkAxesActor.newInstance();
        const widget = vtkOrientationMarkerWidget.newInstance({
            actor: axes,
            interactor: iren,
        });
        widget.setEnabled(true);
        widget.setViewportCorner(vtkOrientationMarkerWidget.Corners.BOTTOM_LEFT);
        widget.setViewportSize(0.15);

        // Main Actor
        const mapper = vtkMapper.newInstance();
        const actor = vtkActor.newInstance();
        actor.setMapper(mapper);
        ren.addActor(actor);

        // Measurement Actors (Spheres & Line) - Using Helpers from utils
        const cyan: [number, number, number] = [0, 1, 1]; // Cyan
        const p1 = createSphereActor(cyan, ren, 0.012);
        const p2 = createSphereActor(cyan, ren, 0.012);
        const line = createLineActor(cyan, ren, 2);

        vtkRef.current = {
            rw, renderer: ren, gl, actor, mapper, interactor: iren, picker,
            measureAssets: {
                p1: { actor: p1.actor, source: p1.source },
                p2: { actor: p2.actor, source: p2.source },
                line: { actor: line.actor, source: line.source }
            }
        };

        // Cleanup
        return () => {
            widget.setEnabled(false);
            widget.delete();
            axes.delete();
            iren.delete();
            gl.delete();
            ren.delete();
            rw.delete();
            vtkRef.current = null;
        };
    }, []);

    // Load Data
    useEffect(() => {
        const ctx = vtkRef.current;
        if (!ctx || !url) return;

        setLoading(true);
        const loadModel = async () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let reader: any;
            if (url.toLowerCase().endsWith('.stl')) reader = vtkSTLReader.newInstance();
            else reader = vtkPLYReader.newInstance();

            await reader.setUrl(url);
            const poly = reader.getOutputData(0);
            const normals = vtkPolyDataNormals.newInstance({ computePointNormals: true, featureAngle: 80 });
            normals.setInputData(poly);
            normals.update();

            ctx.mapper.setInputConnection(normals.getOutputPort());
            ctx.mapper.setScalarVisibility(false);
            ctx.renderer.resetCamera();
            ctx.rw.render();
            setLoading(false);
        };
        loadModel().catch(console.error);
    }, [url]);

    // Handle Visual Updates (Colors/Representation)
    useEffect(() => {
        const ctx = vtkRef.current;
        if (!ctx) return;
        ctx.renderer.setBackground(...bgColor);
        const prop = ctx.actor.getProperty();
        prop.setColor(...actorColor);
        prop.setRepresentation(representation);
        if (representation === 0) prop.setPointSize(3);
        ctx.rw.render();
    }, [bgColor, actorColor, representation]);


    // Click Interaction (Measurement)
    useEffect(() => {
        const ctx = vtkRef.current;
        const container = containerRef.current;
        if (!ctx || !container) return;

        const handleClick = (e: MouseEvent) => {
            if (!isMeasuring) return;

            const rect = container.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = rect.height - (e.clientY - rect.top); // VTK Y is flipped

            ctx.picker.pick([x, y, 0], ctx.renderer);
            const pickedPosition = ctx.picker.getPickPosition();

            // Check if we hit something (empty pick returns usually [0,0,0] or similar check needed, 
            // but CellPicker usually returns id >= 0)
            if (ctx.picker.getCellId() === -1) return;

            setPoints(prev => {
                const newPoints = [...prev, pickedPosition as [number, number, number]];
                if (newPoints.length > 2) return [pickedPosition as [number, number, number]]; // Reset on 3rd click
                return newPoints;
            });
        };

        container.addEventListener('click', handleClick);
        return () => container.removeEventListener('click', handleClick);
    }, [isMeasuring]);

    // Update Measurement Visualization
    useEffect(() => {
        const ctx = vtkRef.current;
        if (!ctx) return;

        const { p1, p2, line } = ctx.measureAssets;
        const [pt1, pt2] = points;
        const labelEl = labelRef.current;

        // Reset visibility
        p1.actor.setVisibility(false);
        p2.actor.setVisibility(false);
        line.actor.setVisibility(false);

        if (labelEl) {
            labelEl.style.display = 'none';
        }

        if (pt1) {
            p1.source.setCenter(pt1);
            p1.actor.setVisibility(true);
        }

        if (pt2) {
            p2.source.setCenter(pt2);
            p2.actor.setVisibility(true);

            line.source.setPoint1(pt1);
            line.source.setPoint2(pt2);
            line.actor.setVisibility(true);

            // Calculate Distance
            const dist = Math.sqrt(
                Math.pow(pt2[0] - pt1[0], 2) +
                Math.pow(pt2[1] - pt1[1], 2) +
                Math.pow(pt2[2] - pt1[2], 2)
            );

            // Update Label Text directly
            if (labelEl) {
                labelEl.innerText = `Distance: ${dist.toFixed(1)}`;
                labelEl.style.display = 'block';
            }

            // Label Position (Midpoint)
            const mid = [
                (pt1[0] + pt2[0]) / 2,
                (pt1[1] + pt2[1]) / 2,
                (pt1[2] + pt2[2]) / 2
            ];

            const updateLabelPosition = () => {
                const innerLabel = labelRef.current; // Re-check ref in callback
                if (!innerLabel || innerLabel.style.display === 'none') return;

                const coord = vtkCoordinate.newInstance();
                coord.setCoordinateSystemToWorld();
                coord.setValue(mid[0], mid[1], mid[2]);
                const displayPos = coord.getComputedDisplayValue(ctx.renderer);

                if (!displayPos) return;

                const dims = ctx.gl.getSize();
                const cssX = displayPos[0];
                const cssY = dims[1] - displayPos[1];

                // Direct DOM update for performance
                innerLabel.style.left = `${cssX}px`;
                innerLabel.style.top = `${cssY}px`;
            };

            updateLabelPosition();
            const sub = ctx.interactor.onRenderEvent(updateLabelPosition);
            return () => sub.unsubscribe();
        }

        ctx.rw.render();
    }, [points]);

    // Handle Resize
    useEffect(() => {
        const ctx = vtkRef.current;
        const container = containerRef.current;
        if (!ctx || !container) return;
        const ob = new ResizeObserver(entries => {
            const { width, height } = entries[0].contentRect;
            ctx.gl.setSize(width, height);
            ctx.rw.render();
        });
        ob.observe(container);
        return () => ob.disconnect();
    }, []);

    return (
        <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative', cursor: isMeasuring ? 'crosshair' : 'default' }}>
            {loading && (
                <div style={{
                    position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                    color: 'white', pointerEvents: 'none', background: 'rgba(0,0,0,0.5)', padding: '10px 20px', borderRadius: '4px'
                }}>
                    Loading Model...
                </div>
            )}

            <div
                ref={labelRef}
                style={{
                    position: 'absolute',
                    display: 'none',
                    transform: 'translate(-50%, -150%)',
                    background: 'rgba(0, 0, 0, 0.7)',
                    backdropFilter: 'blur(4px)',
                    color: '#00ffff',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    pointerEvents: 'none',
                    border: '1px solid rgba(0, 255, 255, 0.3)',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
                    zIndex: 10,
                    whiteSpace: 'nowrap'
                }}
            />
        </div>
    );
});

export default React.memo(VtkViewer);
