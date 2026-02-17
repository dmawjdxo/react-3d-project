
import vtkActor from '@kitware/vtk.js/Rendering/Core/Actor';
import vtkMapper from '@kitware/vtk.js/Rendering/Core/Mapper';
import vtkSphereSource from '@kitware/vtk.js/Filters/Sources/SphereSource';
import vtkLineSource from '@kitware/vtk.js/Filters/Sources/LineSource';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createSphereActor = (color: [number, number, number], renderer: any, radius: number = 0.012) => {
    const source = vtkSphereSource.newInstance({ radius, phiResolution: 20, thetaResolution: 20 });
    const mapper = vtkMapper.newInstance();
    mapper.setInputConnection(source.getOutputPort());
    const actor = vtkActor.newInstance();
    actor.setMapper(mapper);
    actor.getProperty().setColor(...color);
    actor.setVisibility(false);
    renderer.addActor(actor);
    return { actor, source };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createLineActor = (color: [number, number, number], renderer: any, lineWidth: number = 2) => {
    const source = vtkLineSource.newInstance();
    const mapper = vtkMapper.newInstance();
    mapper.setInputConnection(source.getOutputPort());
    const actor = vtkActor.newInstance();
    actor.setMapper(mapper);
    actor.getProperty().setColor(...color);
    actor.getProperty().setLineWidth(lineWidth);
    actor.setVisibility(false);
    renderer.addActor(actor);
    return { actor, source };
};
