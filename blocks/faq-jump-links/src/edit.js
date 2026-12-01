import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { TextControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';

// Flatten nested blocks (FAQ blocks may sit inside groups etc.).
const flatten = ( blocks ) => blocks.flatMap( ( block ) => [ block, ...flatten( block.innerBlocks || [] ) ] );

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { label } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	// The topics this block will list, read live from the FAQ blocks in the editor.
	const topics = useSelect(
		( select ) =>
			flatten( select( 'core/block-editor' ).getBlocks() )
				.filter( ( block ) => 'cb-istp2027/faq' === block.name && block.attributes.title )
				.map( ( block ) => block.attributes.title ),
		[]
	);

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="FAQ Jump Links" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Label', 'cb-istp2027' ) }
				value={ label }
				onChange={ ( value ) => setAttributes( { label: value } ) }
			/>
			<p className="description" style={ { padding: '0.75rem 1rem', margin: 0, background: '#fff' } }>
				{ topics.length
					? __( 'Links to the FAQ topics on this page: ', 'cb-istp2027' ) + topics.join( ' · ' )
					: __( 'No FAQ blocks with a title on this page yet. This block lists their titles automatically.', 'cb-istp2027' ) }
			</p>
		</EditorBlockShell>
	);
}
