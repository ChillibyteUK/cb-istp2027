import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, SelectControl, ToggleControl, TextareaControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, headingLevel, filterLabel, perPage, showExcerpt, emptyTitle, emptyText } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="News Listing" textDomain="cb-istp2027">
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Title (optional)', 'cb-istp2027' ) }
					value={ title }
					onChange={ ( value ) => setAttributes( { title: value } ) }
				/>
				<SelectControl
					label={ __( 'Title level', 'cb-istp2027' ) }
					value={ headingLevel }
					options={ [
						{ label: 'H2', value: 'h2' },
						{ label: 'H3', value: 'h3' },
					] }
					onChange={ ( value ) => setAttributes( { headingLevel: value } ) }
				/>
			</div>
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Filter label', 'cb-istp2027' ) }
					value={ filterLabel }
					onChange={ ( value ) => setAttributes( { filterLabel: value } ) }
				/>
				<TextControl
					type="number"
					min={ 1 }
					max={ 24 }
					label={ __( 'Articles per page', 'cb-istp2027' ) }
					value={ perPage }
					onChange={ ( value ) => setAttributes( { perPage: Math.max( 1, Math.min( 24, Number( value ) || 6 ) ) } ) }
				/>
			</div>
			<ToggleControl
				label={ __( 'Show the excerpt on each card', 'cb-istp2027' ) }
				checked={ showExcerpt }
				onChange={ ( value ) => setAttributes( { showExcerpt: value } ) }
			/>
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'No-articles banner: title', 'cb-istp2027' ) }
					value={ emptyTitle }
					onChange={ ( value ) => setAttributes( { emptyTitle: value } ) }
				/>
				<TextareaControl
					label={ __( 'No-articles banner: text', 'cb-istp2027' ) }
					value={ emptyText }
					onChange={ ( value ) => setAttributes( { emptyText: value } ) }
				/>
			</div>
			<p className="description">
				{ __( 'Filters are the post categories that have articles (Uncategorized is left out). If a Featured block is on the page, its pinned post is left out of this list. With no posts at all, the banner above is shown instead.', 'cb-istp2027' ) }
			</p>
		</EditorBlockShell>
	);
}
