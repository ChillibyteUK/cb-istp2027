import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import EditorBlockShell from '../../_shared/EditorBlockShell';

export default function Edit( { clientId } ) {
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Logo Strip" textDomain="cb-istp2027">
			<p className="description" style={ { padding: '0.75rem 1rem', margin: 0, background: '#fff' } }>
				{ __( 'Shows the partner logos from Site-Wide Settings → Footer, in the same order. The logos are white, so keep the background dark (navy by default).', 'cb-istp2027' ) }
			</p>
		</EditorBlockShell>
	);
}
