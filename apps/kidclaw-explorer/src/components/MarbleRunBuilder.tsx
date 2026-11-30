import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { Play, RotateCcw, Trash2, Plus, MousePointer2, Sparkles } from 'lucide-react';
import { playSfx, speak } from '../../../../shared/audio-tts';

interface TrackElement {
  id: string;
  type: 'ramp' | 'block' | 'bumper';
  x: number;
  y: number;
  angle: number;
  width: number;
  height: number;
}

const MarbleRunBuilder: React.FC = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const [elements, setElements] = useState<TrackElement[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedType, setSelectedType] = useState<'ramp' | 'block' | 'bumper'>('ramp');
  const [isNanoGravity, setIsNanoGravity] = useState(false);

  const initPhysics = () => {
    const engine = Matter.Engine.create();
    engineRef.current = engine;

    const render = Matter.Render.create({
      element: sceneRef.current!,
      engine: engine,
      options: {
        width: sceneRef.current!.offsetWidth,
        height: 600,
        wireframes: false,
        background: 'transparent',
      },
    });
    renderRef.current = render;

    // Add boundaries
    const ground = Matter.Bodies.rectangle(
      sceneRef.current!.offsetWidth / 2,
      610,
      sceneRef.current!.offsetWidth,
      20,
      { isStatic: true, render: { fillStyle: '#1e293b' } }
    );
    const leftWall = Matter.Bodies.rectangle(-10, 300, 20, 600, { isStatic: true });
    const rightWall = Matter.Bodies.rectangle(sceneRef.current!.offsetWidth + 10, 300, 20, 600, { isStatic: true });

    Matter.Composite.add(engine.world, [ground, leftWall, rightWall]);

    Matter.Render.run(render);
    const runner = Matter.Runner.create();
    runnerRef.current = runner;
    Matter.Runner.run(runner, engine);
  };

  useEffect(() => {
    initPhysics();
    return () => {
      if (renderRef.current) {
        Matter.Render.stop(renderRef.current);
        renderRef.current.canvas.remove();
      }
      if (runnerRef.current) Matter.Runner.stop(runnerRef.current);
      if (engineRef.current) Matter.Engine.clear(engineRef.current);
    };
  }, []);

  const addElement = (e: React.MouseEvent) => {
    if (isSimulating) return;
    playSfx('boop');
    const rect = sceneRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newElement: TrackElement = {
      id: Math.random().toString(36).slice(2, 11),
      type: selectedType,
      x,
      y,
      angle: selectedType === 'ramp' ? 0.5 : 0,
      width: selectedType === 'ramp' ? 150 : 60,
      height: 20,
    };

    setElements([...elements, newElement]);

    const body = Matter.Bodies.rectangle(x, y, newElement.width, newElement.height, {
      isStatic: true,
      angle: newElement.angle,
      restitution: selectedType === 'bumper' ? 1.25 : 0.4,
      label: 'track',
      render: {
        fillStyle: selectedType === 'ramp' ? '#3b82f6' : selectedType === 'block' ? '#f59e0b' : '#ef4444',
      },
    });

    Matter.Composite.add(engineRef.current!.world, body);
  };

  const toggleNanoGravity = () => {
    const next = !isNanoGravity;
    setIsNanoGravity(next);
    if (engineRef.current) {
      engineRef.current.gravity.y = next ? 1.8 : 1;
    }
    if (next) {
      playSfx('vroom');
      speak('NanoClaw Turbo Gravity! Marbles drop super fast!');
    } else {
      playSfx('boop');
      speak('Normal Earth gravity restored!');
    }
  };

  const startSimulation = () => {
    setIsSimulating(true);
    playSfx('drop');
    const marble = Matter.Bodies.circle(100, 50, 16, {
      restitution: isNanoGravity ? 0.85 : 0.6,
      friction: 0.0005,
      render: { fillStyle: isNanoGravity ? '#06b6d4' : '#f43f5e' },
    });
    Matter.Composite.add(engineRef.current!.world, marble);
  };

  const resetSimulation = () => {
    playSfx('boop');
    setIsSimulating(false);
    const world = engineRef.current!.world;
    const bodies = Matter.Composite.allBodies(world);
    bodies.forEach(body => {
      if (body.label !== 'track' && !body.isStatic) {
        Matter.Composite.remove(world, body);
      }
    });
  };

  const clearAll = () => {
    playSfx('tryAgain');
    setElements([]);
    setIsSimulating(false);
    const world = engineRef.current!.world;
    const bodies = Matter.Composite.allBodies(world);
    bodies.forEach(body => {
      if (!body.isStatic || body.label === 'track') {
        Matter.Composite.remove(world, body);
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-center justify-between glass p-4 rounded-2xl">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              playSfx('boop');
              setSelectedType('ramp');
            }}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 font-bold transition-all ${selectedType === 'ramp' ? 'bg-blue-500 text-white' : 'glass hover:bg-white/10'}`}
          >
            <Plus className="w-5 h-5" /> Ramp
          </button>
          <button
            onClick={() => {
              playSfx('boop');
              setSelectedType('block');
            }}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 font-bold transition-all ${selectedType === 'block' ? 'bg-orange-500 text-white' : 'glass hover:bg-white/10'}`}
          >
            <Plus className="w-5 h-5" /> Block
          </button>
          <button
            onClick={() => {
              playSfx('boop');
              setSelectedType('bumper');
            }}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 font-bold transition-all ${selectedType === 'bumper' ? 'bg-red-500 text-white' : 'glass hover:bg-white/10'}`}
          >
            <Plus className="w-5 h-5" /> Bumper
          </button>
          <button
            onClick={toggleNanoGravity}
            className={`px-4 py-3 rounded-xl flex items-center gap-2 font-bold transition-all ${isNanoGravity ? 'bg-cyan-500 text-white' : 'glass hover:bg-white/10 text-cyan-300'}`}
          >
            <Sparkles className="w-5 h-5" /> {isNanoGravity ? 'Nano Gravity ON' : 'Nano Gravity'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={isSimulating ? resetSimulation : startSimulation}
            className={`px-5 py-3 rounded-xl flex items-center gap-2 font-bold transition-all ${isSimulating ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'}`}
          >
            {isSimulating ? <RotateCcw className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {isSimulating ? 'Reset Marble' : 'Drop Marble!'}
          </button>
          <button
            onClick={clearAll}
            className="px-4 py-3 rounded-xl glass hover:bg-red-500/20 text-red-300 font-bold flex items-center gap-2"
          >
            <Trash2 className="w-5 h-5" /> Clear
          </button>
        </div>
      </div>

      <div
        ref={sceneRef}
        onClick={addElement}
        className="w-full h-[600px] glass-dark rounded-3xl relative overflow-hidden cursor-crosshair"
      >
        {!isSimulating && elements.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-white/30 pointer-events-none">
            <div className="text-center">
              <MousePointer2 className="w-12 h-12 mx-auto mb-4 opacity-40" />
              <p className="text-2xl font-display font-bold">Tap anywhere to place track pieces!</p>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-white/60 text-sm">
        Design your run, toggle Nano Gravity for high-speed drops, and tap &ldquo;Drop Marble!&rdquo;
      </p>
    </div>
  );
};

export default MarbleRunBuilder;
