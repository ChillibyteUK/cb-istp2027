import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import Edit from './edit';
import metadata from '../block.json';

registerBlockType( metadata.name, {
	edit: Edit,
	// The text under the title is inner blocks; the title, card and layout render in render.php.
	save: () => <InnerBlocks.Content />,
} );
