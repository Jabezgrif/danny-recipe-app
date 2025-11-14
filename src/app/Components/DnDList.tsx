"use client";

import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
    KeyboardSensor,
    TouchSensor,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
    sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Input, Textarea, Button } from "@headlessui/react";
import { MinusCircleIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

type DnDListProps = {
    items: string[];
    setItems: React.Dispatch<React.SetStateAction<string[]>>;
    type?: "input" | "textarea";
    placeholder?: string;
};

export default function DnDList({
    items,
    setItems,
    type = "input",
    placeholder,
}: DnDListProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8, // Require 8px movement before drag starts
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 250,
                tolerance: 5,
            },
        })
    );

    const handleDragEnd = (event: any) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = items.findIndex((_, i) => i.toString() === active.id);
        const newIndex = items.findIndex((_, i) => i.toString() === over.id);

        setItems((prev) => arrayMove(prev, oldIndex, newIndex));
    };

    const handleChange = (index: number, value: string) => {
        setItems((prev) => {
            const updated = [...prev];
            updated[index] = value;
            return updated;
        });
    };

    const handleAdd = () => setItems((prev) => [...prev, ""]);
    const handleRemove = (index: number) =>
        setItems((prev) => prev.filter((_, i) => i !== index));

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map((_, i) => i.toString())} strategy={verticalListSortingStrategy}>
                <ul className="space-y-2">
                    {items.map((item, index) => (
                        <SortableItem
                            key={index.toString()}
                            id={index.toString()}
                            value={item}
                            onChange={(val) => handleChange(index, val)}
                            onRemove={() => handleRemove(index)}
                            type={type}
                            placeholder={`${placeholder} ${index + 1}`}
                            disableRemove={items.length === 1}
                        />
                    ))}
                </ul>
            </SortableContext>
            <Button
                type="button"
                onClick={handleAdd}
                className="mt-2 text-blue-600 hover:underline"
            >
                + Add {placeholder}
            </Button>
        </DndContext>
    );
}

function SortableItem({
    id,
    value,
    onChange,
    onRemove,
    type,
    placeholder,
    disableRemove,
}: {
    id: string;
    value: string;
    onChange: (val: string) => void;
    onRemove: () => void;
    type: "input" | "textarea";
    placeholder: string;
    disableRemove: boolean;
}) {
    const [isEditing, setIsEditing] = useState(false);
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
        useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const FieldComponent =
        type === "textarea" ? (
            <Textarea
                rows={1}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setIsEditing(true)}
                onBlur={() => setIsEditing(false)}
                placeholder={placeholder}
                className="input flex-1 border border-gray-300 p-2 rounded-lg bg-white text-black text-sm"
            />
        ) : (
            <Input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setIsEditing(true)}
                onBlur={() => setIsEditing(false)}
                placeholder={placeholder}
                className="input flex-1 border border-gray-300 p-2 rounded-lg bg-white text-black text-sm"
            />
        );

    return (
        <li
            ref={setNodeRef}
            style={style}
            className={`flex items-center space-x-2 p-2 bg-white border rounded-lg shadow-sm ${
                isEditing ? "" : "cursor-move"
            }`}
        >
            {/* Drag handle that doesn't interfere with inputs */}
            <div
                {...attributes}
                {...listeners}
                className="cursor-move p-1 text-gray-400 hover:text-gray-600"
                style={{ touchAction: "none" }} // Prevent browser handling of touch events
            >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                    <circle cx="2" cy="2" r="1" />
                    <circle cx="6" cy="2" r="1" />
                    <circle cx="10" cy="2" r="1" />
                    <circle cx="2" cy="6" r="1" />
                    <circle cx="6" cy="6" r="1" />
                    <circle cx="10" cy="6" r="1" />
                    <circle cx="2" cy="10" r="1" />
                    <circle cx="6" cy="10" r="1" />
                    <circle cx="10" cy="10" r="1" />
                </svg>
            </div>
            
            {FieldComponent}
            
            <button
                type="button"
                onClick={onRemove}
                className="text-red-500 hover:text-red-700 disabled:opacity-30 disabled:cursor-not-allowed"
                disabled={disableRemove}
            >
                <MinusCircleIcon className="h-6 w-6" />
            </button>
        </li>
    );
}