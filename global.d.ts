declare global {
	interface Document {
		_flowerInt: {
			Init: (main: unknown) => void;
		};
	}
}

export {};
